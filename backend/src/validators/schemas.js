import { z } from 'zod';

const optionalText = (max = 5000) => z.preprocess((value) => value === '' ? undefined : value, z.string().trim().max(max).optional());
const optionalUrl = z.preprocess((value) => value === '' ? undefined : value, z.string().trim().url().refine((value) => /^https?:\/\//i.test(value), 'Use an http or https URL.').optional());
const stringList = z.array(z.string().trim().min(1).max(180)).max(100).optional().default([]);

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  password: z.string().min(12).max(128),
  termsAccepted: z.literal(true),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});

export const forgotPasswordSchema = z.object({ email: z.string().trim().email().max(254) });
export const resetPasswordSchema = z.object({ token: z.string().min(32).max(256), password: z.string().min(12).max(128) });

export const scholarshipCreateSchema = z.object({
  title: z.string().trim().min(3).max(220),
  slug: optionalText(180),
  summary: optionalText(1200),
  description: optionalText(12000),
  provider: optionalText(240),
  providerUrl: optionalUrl,
  destination: optionalText(180),
  eligibleNationalities: stringList,
  eligibility: optionalText(5000),
  studyLevel: optionalText(120),
  fieldsOfStudy: stringList,
  academicRequirements: optionalText(5000),
  fundingType: optionalText(160),
  fundingDetails: optionalText(3000),
  requiredDocuments: stringList,
  applicationInstructions: optionalText(8000),
  deadline: z.preprocess((value) => value === '' || value == null ? null : value, z.coerce.date().nullable().optional()),
  officialUrl: optionalUrl,
  applicationUrl: optionalUrl,
  verificationNotes: optionalText(3000),
  verificationEvidenceUrl: optionalUrl,
  status: z.enum(['draft', 'submitted']).optional().default('draft'),
});

export const scholarshipUpdateSchema = scholarshipCreateSchema.partial();

export const scholarshipQuerySchema = z.object({
  q: z.string().trim().max(180).optional(),
  destination: z.string().trim().max(180).optional(),
  studyLevel: z.string().trim().max(120).optional(),
  featured: z.enum(['true', 'false']).optional(),
  includeExpired: z.enum(['true', 'false']).optional(),
  status: z.string().trim().max(40).optional(),
  page: z.coerce.number().int().min(1).max(10000).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(20),
});
export const adminScholarshipQuerySchema = scholarshipQuerySchema.extend({
  status: z.enum(['draft', 'submitted', 'under_review', 'changes_requested', 'approved', 'rejected', 'published', 'unpublished', 'archived']).optional(),
});

export const applicationCreateSchema = z.object({ scholarshipId: z.string().regex(/^[0-9a-f]{24}$/i, 'Invalid scholarship identifier.'), status: z.enum(['Interested', 'Preparing', 'Applied', 'Under review', 'Successful', 'Unsuccessful']).optional().default('Interested') });
export const applicationUpdateSchema = z.object({
  status: z.enum(['Interested', 'Preparing', 'Applied', 'Under review', 'Successful', 'Unsuccessful']).optional(),
  notes: optionalText(5000),
  submittedAt: z.preprocess((value) => value === '' || value == null ? null : value, z.coerce.date().nullable().optional()),
});
export const profileUpdateSchema = z.object({
  nationality: optionalText(120),
  countryOfResidence: optionalText(120),
  educationLevel: optionalText(120),
  fieldsOfInterest: stringList,
  preferredDestinations: stringList,
  fundingPreferences: stringList,
  academicQualifications: optionalText(3000),
  expectedGraduationYear: z.coerce.number().int().min(1900).max(2200).nullable().optional(),
  academicResults: optionalText(1000),
  studyMode: optionalText(120),
});

export const verificationReviewSchema = z.object({
  decision: z.enum(['approve', 'reject', 'request_changes']),
  notes: z.string().trim().min(5).max(5000),
  evidenceUrl: optionalUrl,
});
