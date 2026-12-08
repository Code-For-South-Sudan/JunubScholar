import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export function createSessionToken(user) {
  return jwt.sign({ sub: user.id, ver: user.tokenVersion }, env.sessionSecret, { expiresIn: `${env.sessionTtlDays}d`, issuer: 'junubscholar-api', audience: 'junubscholar-web' });
}

export function verifySessionToken(token) {
  return jwt.verify(token, env.sessionSecret, { issuer: 'junubscholar-api', audience: 'junubscholar-web' });
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: env.nodeEnv === 'production' || env.cookieSameSite === 'none',
    sameSite: env.cookieSameSite,
    path: '/',
    maxAge: env.sessionTtlDays * 24 * 60 * 60 * 1000,
  };
}

export function setSessionCookie(res, user) {
  res.cookie(env.sessionCookieName, createSessionToken(user), sessionCookieOptions());
}

export function clearSessionCookie(res) {
  const options = sessionCookieOptions();
  delete options.maxAge;
  res.clearCookie(env.sessionCookieName, options);
}
