import { AuditEvent, Scholarship } from '../models/index.js';
import { ApiError } from '../errors/ApiError.js';
import { uniqueSlug } from '../lib/slug.js';
import { sanitizeRichContent } from '../lib/richContent.js';

const richFields = ['summary', 'description', 'eligibility', 'academicRequirements', 'fundingDetails', 'applicationInstructions'];
const safeContent = (record) => Object.fromEntries(richFields.filter((field) => record[field] !== undefined).map((field) => [field, sanitizeRichContent(record[field])]));

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function publicScholarship(record) {
  const content = safeContent(record);
  return {
    id: record.id,
    title: record.title,
    slug: record.slug,
    summary: record.summary,
    description: record.description,
    ...content,
    provider: record.provider,
    providerUrl: record.providerUrl,
    destination: record.destination,
    eligibleNationalities: record.eligibleNationalities,
    eligibility: content.eligibility,
    studyLevel: record.studyLevel,
    fieldsOfStudy: record.fieldsOfStudy,
    academicRequirements: content.academicRequirements,
    fundingType: record.fundingType,
    fundingDetails: content.fundingDetails,
    funding: record.fundingType || content.fundingDetails,
    requiredDocuments: record.requiredDocuments,
    applicationInstructions: content.applicationInstructions,
    deadline: record.deadline,
    officialUrl: record.officialUrl,
    applicationUrl: record.applicationUrl,
    verificationStatus: record.verificationStatus,
    verified: record.verificationStatus === 'VERIFIED',
    isFeatured: record.isFeatured,
    publishedAt: record.publishedAt,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export function adminScholarship(record) {
  const creator = record.createdById?.name ? record.createdById : null;
  return {
    ...publicScholarship(record),
    status: record.status,
    verificationNotes: record.verificationNotes,
    verificationEvidenceUrl: record.verificationEvidenceUrl,
    createdBy: creator ? { id: creator.id, name: creator.name, email: creator.email } : undefined,
    createdById: creator?.id || String(record.createdById),
    verifiedById: record.verifiedById ? String(record.verifiedById._id || record.verifiedById) : null,
  };
}

export async function listPublishedScholarships(filters) {
  const where = { status: 'PUBLISHED' };
  const queryParts = [];
  if (filters.q) queryParts.push(new RegExp(escapeRegex(filters.q), 'i'));
  if (queryParts.length) where.$or = ['title', 'provider', 'destination', 'summary'].map((field) => ({ [field]: queryParts[0] }));
  if (filters.destination) where.destination = new RegExp(escapeRegex(filters.destination), 'i');
  if (filters.studyLevel) where.studyLevel = new RegExp(escapeRegex(filters.studyLevel), 'i');
  if (filters.featured === 'true') where.isFeatured = true;
  if (filters.includeExpired !== 'true') where.$and = [{ $or: [{ deadline: null }, { deadline: { $gte: new Date() } }] }];
  const [records, total] = await Promise.all([
    Scholarship.find(where).sort({ deadline: 1, publishedAt: -1 }).skip((filters.page - 1) * filters.limit).limit(filters.limit),
    Scholarship.countDocuments(where),
  ]);
  return { items: records.map(publicScholarship), total, page: filters.page, limit: filters.limit };
}

export async function getPublishedScholarship(slug) {
  const record = await Scholarship.findOne({ slug, status: 'PUBLISHED' });
  if (!record) throw new ApiError(404, 'This scholarship is not available.');
  return publicScholarship(record);
}

export async function getAdminScholarship(id) {
  const record = await Scholarship.findById(id).populate('createdById', 'name email');
  if (!record) throw new ApiError(404, 'Scholarship record not found.');
  return adminScholarship(record);
}

export async function listAdminScholarships(filters) {
  const where = {};
  if (filters.status) where.status = filters.status.toUpperCase();
  if (filters.destination) where.destination = new RegExp(escapeRegex(filters.destination), 'i');
  if (filters.q) {
    const regex = new RegExp(escapeRegex(filters.q), 'i');
    where.$or = ['title', 'provider', 'destination'].map((field) => ({ [field]: regex }));
  }
  const [records, total] = await Promise.all([
    Scholarship.find(where).populate('createdById', 'name email').sort({ updatedAt: -1 }).skip((filters.page - 1) * filters.limit).limit(filters.limit),
    Scholarship.countDocuments(where),
  ]);
  return { items: records.map(adminScholarship), total, page: filters.page, limit: filters.limit };
}

export async function createScholarship(input, actor) {
  const { status, ...fields } = input;
  const submitted = status === 'submitted';
  const slug = await uniqueSlug(input.slug, input.title);
  const record = await Scholarship.create({
    ...fields, ...safeContent(fields), slug,
    status: submitted ? 'SUBMITTED' : 'DRAFT',
    verificationStatus: submitted ? 'PENDING' : 'NOT_VERIFIED',
    createdById: actor.id,
    updatedById: actor.id,
    ...(submitted ? { verificationNotes: input.verificationNotes || null, verificationEvidenceUrl: input.verificationEvidenceUrl || null } : {}),
  });
  await AuditEvent.create({ actorId: actor.id, action: submitted ? 'scholarship.submitted' : 'scholarship.created', entityType: 'scholarship', entityId: record.id, details: { status: record.status } });
  await record.populate('createdById', 'name email');
  return record;
}

export async function updateScholarship(id, input, actor) {
  const existing = await Scholarship.findById(id);
  if (!existing) throw new ApiError(404, 'Scholarship record not found.');
  if (existing.status === 'ARCHIVED') throw new ApiError(409, 'Archived records cannot be edited.');
  const { status, slug: requestedSlug, ...fields } = input;
  const criticalFields = ['title', 'provider', 'eligibleNationalities', 'eligibility', 'fundingType', 'fundingDetails', 'officialUrl', 'applicationUrl'];
  const criticalChange = criticalFields.some((key) => key in fields);
  const data = { ...fields, ...safeContent(fields), updatedById: actor.id };
  if (requestedSlug) data.slug = await uniqueSlug(requestedSlug, input.title || existing.title, id);
  if (status === 'submitted' || (existing.status === 'PUBLISHED' && criticalChange)) {
    data.status = 'SUBMITTED';
    data.verificationStatus = 'PENDING';
    data.verifiedById = null;
    data.publishedAt = null;
  }
  if (status === 'draft' && existing.status !== 'PUBLISHED' && !criticalChange) data.status = 'DRAFT';
  if (data.status === 'SUBMITTED') {
    data.verificationNotes = input.verificationNotes ?? existing.verificationNotes;
    data.verificationEvidenceUrl = input.verificationEvidenceUrl ?? existing.verificationEvidenceUrl;
  }
  const record = await Scholarship.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true }).populate('createdById', 'name email');
  await AuditEvent.create({ actorId: actor.id, action: 'scholarship.updated', entityType: 'scholarship', entityId: record.id, details: { status: record.status, reVerificationRequired: data.status === 'SUBMITTED' } });
  return record;
}
