import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const options = { timestamps: true, versionKey: false, toJSON: { virtuals: true, transform: (_doc, value) => { value.id = String(value._id); delete value._id; } }, toObject: { virtuals: true } };

const profileSchema = new Schema({
  nationality: String, countryOfResidence: String, educationLevel: String,
  fieldsOfInterest: { type: [String], default: [] }, preferredDestinations: { type: [String], default: [] },
  fundingPreferences: { type: [String], default: [] }, academicQualifications: String,
  expectedGraduationYear: Number, academicResults: String, studyMode: String,
}, { _id: false, timestamps: true });

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['STUDENT', 'CONTRIBUTOR', 'ADMIN'], default: 'STUDENT', index: true },
  acceptedTermsAt: Date, tokenVersion: { type: Number, default: 0 }, profile: { type: profileSchema, default: () => ({}) },
}, options);

const scholarshipSchema = new Schema({
  title: { type: String, required: true, trim: true }, slug: { type: String, required: true, unique: true },
  summary: String, description: String, provider: String, providerUrl: String, destination: String,
  eligibleNationalities: { type: [String], default: [] }, eligibility: String, studyLevel: String,
  fieldsOfStudy: { type: [String], default: [] }, academicRequirements: String, fundingType: String,
  fundingDetails: String, requiredDocuments: { type: [String], default: [] }, applicationInstructions: String,
  deadline: Date, officialUrl: String, applicationUrl: String, verificationNotes: String, verificationEvidenceUrl: String,
  status: { type: String, enum: ['DRAFT','SUBMITTED','UNDER_REVIEW','CHANGES_REQUESTED','APPROVED','REJECTED','PUBLISHED','UNPUBLISHED','ARCHIVED'], default: 'DRAFT', index: true },
  verificationStatus: { type: String, enum: ['NOT_VERIFIED','PENDING','VERIFIED','REJECTED'], default: 'NOT_VERIFIED', index: true },
  isFeatured: { type: Boolean, default: false }, publishedAt: Date,
  createdById: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  updatedById: { type: Schema.Types.ObjectId, ref: 'User' }, verifiedById: { type: Schema.Types.ObjectId, ref: 'User' },
}, options);
scholarshipSchema.index({ status: 1, deadline: 1 });
scholarshipSchema.index({ isFeatured: 1, status: 1 });
scholarshipSchema.index({ title: 'text', provider: 'text', destination: 'text', summary: 'text' });

const savedScholarshipSchema = new Schema({ userId: { type: Schema.Types.ObjectId, ref: 'User', required: true }, scholarshipId: { type: Schema.Types.ObjectId, ref: 'Scholarship', required: true } }, options);
savedScholarshipSchema.index({ userId: 1, scholarshipId: 1 }, { unique: true });

const applicationSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  scholarshipId: { type: Schema.Types.ObjectId, ref: 'Scholarship', required: true },
  status: { type: String, enum: ['INTERESTED','PREPARING','APPLIED','UNDER_REVIEW','SUCCESSFUL','UNSUCCESSFUL'], default: 'INTERESTED' },
  notes: String, submittedAt: Date,
}, options);
applicationSchema.index({ userId: 1, scholarshipId: 1 }, { unique: true });

const verificationReviewSchema = new Schema({
  scholarshipId: { type: Schema.Types.ObjectId, ref: 'Scholarship', required: true },
  reviewerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  decision: { type: String, enum: ['APPROVE','REJECT','REQUEST_CHANGES'], required: true },
  notes: { type: String, required: true }, evidenceUrl: String,
}, options);
verificationReviewSchema.index({ scholarshipId: 1, createdAt: -1 });

const auditEventSchema = new Schema({
  actorId: { type: Schema.Types.ObjectId, ref: 'User' }, action: { type: String, required: true },
  entityType: { type: String, required: true }, entityId: String, details: Schema.Types.Mixed,
}, options);

const passwordResetTokenSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  tokenHash: { type: String, required: true, unique: true }, expiresAt: { type: Date, required: true }, usedAt: Date,
}, { ...options, timestamps: { createdAt: true, updatedAt: false } });
passwordResetTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const User = model('User', userSchema);
export const Scholarship = model('Scholarship', scholarshipSchema);
export const SavedScholarship = model('SavedScholarship', savedScholarshipSchema);
export const Application = model('Application', applicationSchema);
export const VerificationReview = model('VerificationReview', verificationReviewSchema);
export const AuditEvent = model('AuditEvent', auditEventSchema);
export const PasswordResetToken = model('PasswordResetToken', passwordResetTokenSchema);
