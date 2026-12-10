import { createHash, randomBytes } from 'node:crypto';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { AuditEvent, PasswordResetToken, User } from '../models/index.js';
import { env } from '../config/env.js';
import { ApiError } from '../errors/ApiError.js';
import { hashPassword, verifyPassword } from '../lib/password.js';
import { clearSessionCookie, setSessionCookie } from '../lib/session.js';
import { parseBody } from '../lib/validation.js';
import { requireAuth } from '../middleware/auth.js';
import { forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema } from '../validators/schemas.js';
import { sendPasswordResetEmail } from '../services/mailer.js';

export const authRouter = Router();
authRouter.use((_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
const makeAuthLimiter = (options = {}) => rateLimit({
  windowMs: env.authRateLimitWindowMs,
  limit: env.authRateLimitMax,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many attempts. Wait a little and try again.' },
  ...options,
});
const registerLimiter = makeAuthLimiter();
const loginLimiter = makeAuthLimiter({ skipSuccessfulRequests: true });
const forgotPasswordLimiter = makeAuthLimiter();
const resetPasswordLimiter = makeAuthLimiter();
const registrationMessage = 'Your account is ready if this email is new. If you already had an account, log in with it or reset your password.';

function safeUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role.toLowerCase(), createdAt: user.createdAt };
}

function setLoggedIn(res, user) {
  setSessionCookie(res, user);
}

authRouter.post('/register', registerLimiter, async (req, res) => {
  const input = parseBody(registerSchema, req.body);
  const email = input.email.toLowerCase();
  const passwordHash = await hashPassword(input.password);
  let user;
  try {
    user = await User.create({
      name: input.name,
      email,
      passwordHash,
      role: 'STUDENT',
      acceptedTermsAt: new Date(),
      profile: {},
    });
  } catch (error) {
    // Keep duplicate and successful registration responses indistinguishable.
    if (error?.code !== 11000) throw error;
    return res.status(202).json({ message: registrationMessage });
  }
  res.status(202).json({ message: registrationMessage });
  void AuditEvent.create({ actorId: user.id, action: 'account.registered', entityType: 'user', entityId: user.id })
    .catch((error) => console.warn('[audit] Registration event could not be recorded.', error.message));
});

authRouter.post('/login', loginLimiter, async (req, res) => {
  const input = parseBody(loginSchema, req.body);
  const user = await User.findOne({ email: input.email.toLowerCase() }).select('+passwordHash');
  const passwordValid = await verifyPassword(input.password, user?.passwordHash);
  const valid = user && user.role === 'STUDENT' && passwordValid;
  if (!valid) throw new ApiError(401, 'Email or password is incorrect.');
  setLoggedIn(res, user);
  res.json({ user: safeUser(user) });
});

authRouter.get('/me', requireAuth, (req, res) => {
  res.json({ user: safeUser(req.user), profile: req.user.profile || null });
});

authRouter.post('/logout', requireAuth, async (req, res) => {
  req.user.tokenVersion += 1;
  await req.user.save();
  clearSessionCookie(res);
  await AuditEvent.create({ actorId: req.user.id, action: 'account.logout', entityType: 'user', entityId: req.user.id });
  res.status(204).end();
});

authRouter.post('/forgot-password', forgotPasswordLimiter, async (req, res) => {
  const { email } = parseBody(forgotPasswordSchema, req.body);
  const user = await User.findOne({ email: email.toLowerCase() }).select('email');
  if (user) {
    const token = randomBytes(32).toString('base64url');
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await PasswordResetToken.deleteMany({ userId: user.id, usedAt: null });
    await PasswordResetToken.create({ userId: user.id, tokenHash, expiresAt });
    void sendPasswordResetEmail(user.email, token).catch((error) => console.warn('[email] Password reset message could not be sent.', error.message));
  }
  res.status(202).json({ message: 'If an account matches that address, password reset instructions will be sent.' });
});

authRouter.post('/reset-password', resetPasswordLimiter, async (req, res) => {
  const input = parseBody(resetPasswordSchema, req.body);
  const tokenHash = createHash('sha256').update(input.token).digest('hex');
  const tokenRecord = await PasswordResetToken.findOneAndDelete({ tokenHash, usedAt: null, expiresAt: { $gt: new Date() } });
  if (!tokenRecord) throw new ApiError(400, 'This reset link is invalid or expired. Request a new one.');
  const passwordHash = await hashPassword(input.password);
  await User.updateOne({ _id: tokenRecord.userId }, { $set: { passwordHash }, $inc: { tokenVersion: 1 } });
  await PasswordResetToken.deleteMany({ userId: tokenRecord.userId });
  res.json({ message: 'Password updated. Sign in with your new password.' });
});
