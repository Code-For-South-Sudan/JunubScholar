import 'dotenv/config';
import { connectDatabase, disconnectDatabase } from './db/mongo.js';
import { AuditEvent, User } from './models/index.js';
import { hashPassword } from './lib/password.js';

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;

try {
  await connectDatabase();
  if (!email || !password || password.length < 12) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters) before running npm run admin:create.');
  }
  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.role !== 'ADMIN') throw new Error('That email already belongs to a non-admin account. Use a separate admin email.');
    console.info(`Administrator account already exists for ${email}. Password was not changed.`);
  } else {
    const user = await User.create({ name: 'JunubScholar Administrator', email, passwordHash: await hashPassword(password), role: 'ADMIN' });
    await AuditEvent.create({ actorId: user.id, action: 'admin.bootstrap', entityType: 'user', entityId: user.id });
    console.info(`Administrator account created for ${email}.`);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
