import { connectDatabase, disconnectDatabase } from './mongo.js';
import { Application, AuditEvent, PasswordResetToken, SavedScholarship, Scholarship, User, VerificationReview } from '../models/index.js';

try {
  await connectDatabase();
  const models = [User, Scholarship, SavedScholarship, Application, VerificationReview, AuditEvent, PasswordResetToken];
  await Promise.all(models.map((entry) => entry.createIndexes()));
  console.info(`MongoDB is ready. Ensured indexes for ${models.length} collections.`);
} catch (error) {
  console.error('MongoDB setup failed. Confirm the server is running and MONGODB_URI is correct.', error.message);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
