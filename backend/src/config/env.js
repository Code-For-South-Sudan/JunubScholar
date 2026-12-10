import 'dotenv/config';

const required = ['MONGODB_URI', 'SESSION_SECRET'];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
}
if ((process.env.SESSION_SECRET || '').length < 32) {
  throw new Error('SESSION_SECRET must contain at least 32 characters.');
}

export const env = Object.freeze({
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 3000),
  apiBasePath: process.env.API_BASE_PATH || '/api/v1',
  mongoUri: process.env.MONGODB_URI,
  sessionSecret: process.env.SESSION_SECRET,
  sessionCookieName: process.env.SESSION_COOKIE_NAME || 'junubscholar_session',
  sessionTtlDays: Number(process.env.SESSION_TTL_DAYS || 7),
  cookieSameSite: process.env.COOKIE_SAME_SITE || (process.env.NODE_ENV === 'production' ? 'none' : 'lax'),
  allowedOrigins: (process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://localhost:4173')
    .split(',').map((origin) => origin.trim()).filter(Boolean),
  authRateLimitWindowMs: Number(process.env.AUTH_RATE_LIMIT_WINDOW_MS || 900_000),
  authRateLimitMax: Number(process.env.AUTH_RATE_LIMIT_MAX || 10),
  resendApiKey: process.env.RESEND_API_KEY || '',
  emailFrom: process.env.EMAIL_FROM || '',
  passwordResetUrl: process.env.PASSWORD_RESET_URL || '',
});
