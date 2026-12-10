import { Router } from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import { fileTypeFromBuffer } from 'file-type';
import rateLimit from 'express-rate-limit';
import { AuditEvent, Scholarship, User, VerificationReview } from '../models/index.js';
import { env } from '../config/env.js';
import { ApiError } from '../errors/ApiError.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { verifyPassword } from '../lib/password.js';
import { setSessionCookie } from '../lib/session.js';
import { parseBody, parseQuery } from '../lib/validation.js';
import { adminScholarshipQuerySchema, loginSchema, scholarshipCreateSchema, scholarshipUpdateSchema, verificationReviewSchema } from '../validators/schemas.js';
import { adminScholarship, createScholarship, getAdminScholarship, listAdminScholarships, updateScholarship } from '../services/scholarships.js';

export const adminRouter = Router();
const mediaUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024, files: 1, fields: 0 } });
const mediaUploadLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-8', legacyHeaders: false, message: { message: 'Too many uploads. Please wait a little before trying again.' } });
const acceptedMediaTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm']);
const mediaBucket = () => new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'scholarshipMedia' });
const adminLoginLimiter = rateLimit({ windowMs: env.authRateLimitWindowMs, limit: env.authRateLimitMax, skipSuccessfulRequests: true, standardHeaders: 'draft-8', legacyHeaders: false, message: { message: 'Too many attempts. Wait a little and try again.' } });

adminRouter.post('/login', adminLoginLimiter, async (req, res) => {
  res.set('Cache-Control', 'no-store');
  const input = parseBody(loginSchema, req.body);
  const user = await User.findOne({ email: input.email.toLowerCase() }).select('+passwordHash');
  const passwordValid = await verifyPassword(input.password, user?.passwordHash);
  const valid = user && user.role === 'ADMIN' && passwordValid;
  if (!valid) throw new ApiError(401, 'Email or password is incorrect.');
  setSessionCookie(res, user);
  await AuditEvent.create({ actorId: user.id, action: 'admin.login', entityType: 'user', entityId: user.id });
  res.json({ user: { id: user.id, name: user.name, email: user.email, role: 'admin' } });
});

adminRouter.use(requireAuth, requireRole('ADMIN'));

adminRouter.post('/media', mediaUploadLimiter, mediaUpload.single('file'), async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Choose an image or video to upload.');
  const detected = await fileTypeFromBuffer(req.file.buffer);
  if (!detected || !acceptedMediaTypes.has(detected.mime)) throw new ApiError(415, 'Use a JPEG, PNG, WebP, or GIF image, or an MP4 or WebM video.');
  if (detected.mime.startsWith('image/') && req.file.size > 10 * 1024 * 1024) throw new ApiError(413, 'Images must be 10 MB or smaller.');
  const filename = req.file.originalname.replace(/[^\p{L}\p{N}._-]/gu, '_').slice(0, 120) || 'media';
  const bucket = mediaBucket();
  const stream = bucket.openUploadStream(filename, {
    contentType: detected.mime,
    metadata: { contentType: detected.mime, uploadedBy: req.user.id },
  });
  await new Promise((resolve, reject) => {
    stream.once('finish', resolve);
    stream.once('error', reject);
    stream.end(req.file.buffer);
  });
  const id = String(stream.id);
  res.status(201).json({ media: { id, url: `/api/v1/media/${id}`, contentType: detected.mime, kind: detected.mime.startsWith('video/') ? 'video' : 'image' } });
});

adminRouter.delete('/media/:id', async (req, res) => {
  if (!/^[a-f\d]{24}$/i.test(req.params.id)) throw new ApiError(404, 'Media was not found.');
  try { await mediaBucket().delete(new mongoose.Types.ObjectId(req.params.id)); }
  catch { throw new ApiError(404, 'Media was not found.'); }
  res.status(204).end();
});

adminRouter.get('/dashboard', async (_req, res) => {
  const now = new Date();
  const [totalUsers, publishedScholarships, pendingReviews, expiredScholarships, activity] = await Promise.all([
    User.countDocuments(),
    Scholarship.countDocuments({ status: 'PUBLISHED' }),
    Scholarship.countDocuments({ status: { $in: ['SUBMITTED', 'UNDER_REVIEW'] } }),
    Scholarship.countDocuments({ status: 'PUBLISHED', deadline: { $lt: now } }),
    AuditEvent.find().populate('actorId', 'name').sort({ createdAt: -1 }).limit(8),
  ]);
  res.json({
    summary: { totalUsers, publishedScholarships, pendingReviews, expiredScholarships },
    recentActivity: activity.map((entry) => ({ id: entry.id, action: entry.action, description: entry.details?.summary || entry.entityType, actor: entry.actorId?.name || 'System', targetId: entry.entityId, createdAt: entry.createdAt })),
  });
});

adminRouter.get('/scholarships', async (req, res) => {
  const filters = parseQuery(adminScholarshipQuerySchema, req.query);
  res.json(await listAdminScholarships(filters));
});

adminRouter.post('/scholarships', async (req, res) => {
  const input = parseBody(scholarshipCreateSchema, req.body);
  const record = await createScholarship(input, req.user);
  res.status(201).json({ scholarship: adminScholarship(record) });
});

adminRouter.get('/scholarships/:id', async (req, res) => {
  res.json({ scholarship: await getAdminScholarship(req.params.id) });
});

adminRouter.patch('/scholarships/:id', async (req, res) => {
  const input = parseBody(scholarshipUpdateSchema, req.body);
  if (!Object.keys(input).length) throw new ApiError(400, 'Add at least one field to update.');
  const record = await updateScholarship(req.params.id, input, req.user);
  res.json({ scholarship: adminScholarship(record) });
});

adminRouter.post('/scholarships/:id/publish', async (req, res) => {
  const current = await Scholarship.findById(req.params.id);
  if (!current) throw new ApiError(404, 'Scholarship record not found.');
  if (current.status !== 'APPROVED' || current.verificationStatus !== 'VERIFIED') throw new ApiError(409, 'Only verified and approved scholarships can be published.');
  current.status = 'PUBLISHED';
  current.publishedAt = new Date();
  current.updatedById = req.user.id;
  await current.save();
  await AuditEvent.create({ actorId: req.user.id, action: 'scholarship.published', entityType: 'scholarship', entityId: current.id });
  await current.populate('createdById', 'name email');
  res.json({ scholarship: adminScholarship(current) });
});

adminRouter.post('/scholarships/:id/unpublish', async (req, res) => {
  const current = await Scholarship.findById(req.params.id);
  if (!current) throw new ApiError(404, 'Scholarship record not found.');
  if (current.status !== 'PUBLISHED') throw new ApiError(409, 'Only published scholarships can be unpublished.');
  current.status = 'UNPUBLISHED';
  current.updatedById = req.user.id;
  await current.save();
  await AuditEvent.create({ actorId: req.user.id, action: 'scholarship.unpublished', entityType: 'scholarship', entityId: current.id });
  await current.populate('createdById', 'name email');
  res.json({ scholarship: adminScholarship(current) });
});

adminRouter.post('/scholarships/:id/archive', async (req, res) => {
  const current = await Scholarship.findById(req.params.id);
  if (!current) throw new ApiError(404, 'Scholarship record not found.');
  current.status = 'ARCHIVED';
  current.updatedById = req.user.id;
  await current.save();
  await AuditEvent.create({ actorId: req.user.id, action: 'scholarship.archived', entityType: 'scholarship', entityId: current.id });
  await current.populate('createdById', 'name email');
  res.json({ scholarship: adminScholarship(current) });
});

adminRouter.get('/verification', async (_req, res) => {
  const items = await Scholarship.find({ status: { $in: ['SUBMITTED', 'UNDER_REVIEW'] } })
    .populate('createdById', 'name email').sort({ updatedAt: 1 }).limit(100);
  res.json({ items: items.map((record) => ({ ...adminScholarship(record), contributorName: record.createdById?.name })) });
});

adminRouter.post('/verification/:id/review', async (req, res) => {
  const input = parseBody(verificationReviewSchema, req.body);
  if (input.decision === 'approve' && !input.evidenceUrl) throw new ApiError(400, 'Evidence URL is required before approval.');
  const record = await Scholarship.findById(req.params.id);
  if (!record) throw new ApiError(404, 'Submission not found.');
  if (!['SUBMITTED', 'UNDER_REVIEW'].includes(record.status)) throw new ApiError(409, 'This submission is no longer awaiting review.');
  const decisionMap = { approve: 'APPROVE', reject: 'REJECT', request_changes: 'REQUEST_CHANGES' };
  record.status = { approve: 'APPROVED', reject: 'REJECTED', request_changes: 'CHANGES_REQUESTED' }[input.decision];
  record.verificationStatus = { approve: 'VERIFIED', reject: 'REJECTED', request_changes: 'PENDING' }[input.decision];
  record.verificationNotes = input.notes;
  record.verificationEvidenceUrl = input.evidenceUrl || null;
  record.verifiedById = input.decision === 'request_changes' ? null : req.user.id;
  record.updatedById = req.user.id;
  await record.save();
  const review = await VerificationReview.create({ scholarshipId: record.id, reviewerId: req.user.id, decision: decisionMap[input.decision], notes: input.notes, evidenceUrl: input.evidenceUrl || null });
  await AuditEvent.create({ actorId: req.user.id, action: `scholarship.review.${input.decision}`, entityType: 'scholarship', entityId: record.id, details: { reviewId: review.id, status: record.status } });
  res.status(201).json({ review: { id: review.id, decision: review.decision, createdAt: review.createdAt } });
});
