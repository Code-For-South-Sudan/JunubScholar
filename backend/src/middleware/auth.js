import { User } from '../models/index.js';
import { env } from '../config/env.js';
import { ApiError } from '../errors/ApiError.js';
import { verifySessionToken } from '../lib/session.js';

export async function requireAuth(req, _res, next) {
  const token = req.cookies?.[env.sessionCookieName];
  if (!token) return next(new ApiError(401, 'Sign in to continue.'));
  let claims;
  try {
    claims = verifySessionToken(token);
  } catch {
    return next(new ApiError(401, 'Your session has expired. Sign in again.'));
  }
  const user = await User.findById(claims.sub);
  if (!user || user.tokenVersion !== claims.ver) return next(new ApiError(401, 'Your session has expired. Sign in again.'));
  req.user = user;
  return next();
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) return next(new ApiError(403, 'You do not have permission to perform this action.'));
    next();
  };
}
