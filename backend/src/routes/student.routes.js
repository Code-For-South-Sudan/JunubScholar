import { Router } from 'express';
import mongoose from 'mongoose';
import { Application, SavedScholarship, Scholarship, User } from '../models/index.js';
import { ApiError } from '../errors/ApiError.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { parseBody } from '../lib/validation.js';
import { applicationCreateSchema, applicationUpdateSchema, profileUpdateSchema } from '../validators/schemas.js';
import { publicScholarship } from '../services/scholarships.js';
import { getRecommendations } from '../services/recommendations.js';

export const studentRouter = Router();
studentRouter.use(requireAuth, requireRole('STUDENT'));

const toDbStatus = (value) => value.toUpperCase().replaceAll(' ', '_');
const toUiStatus = (value) => ({ INTERESTED: 'Interested', PREPARING: 'Preparing', APPLIED: 'Applied', UNDER_REVIEW: 'Under review', SUCCESSFUL: 'Successful', UNSUCCESSFUL: 'Unsuccessful' })[value] || value;
const applicationShape = (application) => ({
  id: application.id,
  status: toUiStatus(application.status),
  notes: application.notes,
  submittedAt: application.submittedAt,
  deadline: application.scholarship?.deadline,
  title: application.scholarship?.title,
  slug: application.scholarship?.slug,
  scholarship: application.scholarship ? publicScholarship(application.scholarship) : null,
  createdAt: application.createdAt,
  updatedAt: application.updatedAt,
});

studentRouter.get('/dashboard', async (req, res) => {
  const now = new Date();
  const [savedCount, trackedCount, submittedCount, deadlineCount, applications, saved, recommendations] = await Promise.all([
    SavedScholarship.countDocuments({ userId: req.user.id }),
    Application.countDocuments({ userId: req.user.id }),
    Application.countDocuments({ userId: req.user.id, status: { $in: ['APPLIED', 'UNDER_REVIEW', 'SUCCESSFUL', 'UNSUCCESSFUL'] } }),
    Application.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(req.user.id) } },
      { $lookup: { from: 'scholarships', localField: 'scholarshipId', foreignField: '_id', as: 'scholarship' } },
      { $unwind: '$scholarship' },
      { $match: { 'scholarship.status': 'PUBLISHED', 'scholarship.deadline': { $gte: now } } },
      { $sort: { 'scholarship.deadline': 1 } },
      { $addFields: { id: { $toString: '$_id' }, 'scholarship.id': { $toString: '$scholarship._id' } } },
      { $facet: { count: [{ $count: 'value' }], items: [{ $limit: 8 }] } },
    ]),
    SavedScholarship.find({ userId: req.user.id }).populate('scholarshipId').sort({ createdAt: -1 }).limit(5),
    getRecommendations(req.user.id, 4),
  ]);
  const user = req.user;
  const { count: deadlineCounts, items: activeApplications } = applications[0] || { count: [], items: [] };
  const recentActivity = [
    ...saved.filter((entry) => entry.scholarshipId).map((entry) => ({ id: `saved-${entry.id}`, description: `Saved ${entry.scholarshipId.title}`, createdAt: entry.createdAt })),
    ...activeApplications.map((entry) => ({ id: `application-${entry.id}`, description: `Updated application for ${entry.scholarship.title}`, createdAt: entry.updatedAt })),
  ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 6);
  res.json({
    student: { id: user.id, name: user.name },
    summary: { savedCount, trackedCount, submittedCount, upcomingDeadlineCount: deadlineCounts[0]?.value || 0 },
    upcomingDeadlines: activeApplications.map((entry) => applicationShape({ ...entry, scholarship: entry.scholarship })),
    recommendations,
    recentActivity,
  });
});

studentRouter.get('/profile', async (req, res) => {
  const user = await User.findById(req.user.id).select('profile');
  res.json({ profile: user?.profile || null });
});

studentRouter.patch('/profile', async (req, res) => {
  const input = parseBody(profileUpdateSchema, req.body);
  const user = await User.findById(req.user.id);
  if (!user) throw new ApiError(404, 'Student account not found.');
  user.profile = { ...user.profile?.toObject(), ...input };
  await user.save();
  res.json({ profile: user.profile });
});

studentRouter.get('/recommendations', async (req, res) => {
  res.json({ items: await getRecommendations(req.user.id) });
});

studentRouter.get('/saved', async (req, res) => {
  const records = await SavedScholarship.find({ userId: req.user.id }).populate('scholarshipId').sort({ createdAt: -1 });
  res.json({ items: records.filter((entry) => entry.scholarshipId).map((entry) => ({ id: entry.id, savedAt: entry.createdAt, expired: Boolean(entry.scholarshipId.deadline && entry.scholarshipId.deadline < new Date()), scholarship: publicScholarship(entry.scholarshipId) })) });
});

studentRouter.post('/saved', async (req, res) => {
  const scholarshipId = parseBody(applicationCreateSchema.pick({ scholarshipId: true }), req.body).scholarshipId;
  const scholarship = await Scholarship.findOne({ _id: scholarshipId, status: 'PUBLISHED' }).select('_id');
  if (!scholarship) throw new ApiError(404, 'This scholarship is not available to save.');
  const saved = await SavedScholarship.findOneAndUpdate({ userId: req.user.id, scholarshipId }, { $setOnInsert: { userId: req.user.id, scholarshipId } }, { upsert: true, new: true }).populate('scholarshipId');
  res.status(200).json({ saved: { id: saved.id, savedAt: saved.createdAt, scholarship: publicScholarship(saved.scholarshipId) } });
});

studentRouter.delete('/saved/:scholarshipId', async (req, res) => {
  if (!/^[0-9a-f]{24}$/i.test(req.params.scholarshipId)) throw new ApiError(400, 'Invalid scholarship identifier.');
  await SavedScholarship.deleteOne({ userId: req.user.id, scholarshipId: req.params.scholarshipId });
  res.status(204).end();
});

studentRouter.get('/applications', async (req, res) => {
  const records = await Application.find({ userId: req.user.id }).populate('scholarshipId').sort({ updatedAt: -1 });
  res.json({ items: records.filter((entry) => entry.scholarshipId).map((entry) => applicationShape({ ...entry.toObject(), scholarship: entry.scholarshipId })) });
});

studentRouter.post('/applications', async (req, res) => {
  const input = parseBody(applicationCreateSchema, req.body);
  const scholarship = await Scholarship.findOne({ _id: input.scholarshipId, status: 'PUBLISHED' }).select('_id');
  if (!scholarship) throw new ApiError(404, 'This scholarship is not available to track.');
  const application = await Application.findOneAndUpdate(
    { userId: req.user.id, scholarshipId: input.scholarshipId },
    { $setOnInsert: { userId: req.user.id, scholarshipId: input.scholarshipId, status: toDbStatus(input.status) } },
    { upsert: true, new: true },
  ).populate('scholarshipId');
  res.status(200).json({ application: applicationShape({ ...application.toObject(), scholarship: application.scholarshipId }) });
});

studentRouter.patch('/applications/:id', async (req, res) => {
  const input = parseBody(applicationUpdateSchema, req.body);
  const data = { ...input, ...(input.status ? { status: toDbStatus(input.status) } : {}) };
  const application = await Application.findOneAndUpdate({ _id: req.params.id, userId: req.user.id }, { $set: data }, { new: true, runValidators: true }).populate('scholarshipId');
  if (!application) throw new ApiError(404, 'Application record not found.');
  res.json({ application: applicationShape({ ...application.toObject(), scholarship: application.scholarshipId }) });
});

studentRouter.delete('/applications/:id', async (req, res) => {
  const deleted = await Application.deleteOne({ _id: req.params.id, userId: req.user.id });
  if (!deleted.deletedCount) throw new ApiError(404, 'Application record not found.');
  res.status(204).end();
});
