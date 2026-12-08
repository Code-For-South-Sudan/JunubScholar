import cors from 'cors';
import helmet from 'helmet';
import { env } from '../config/env.js';
import { ApiError } from '../errors/ApiError.js';

export const securityHeaders = helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } });

export const corsOptions = cors({
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Accept'],
  origin(origin, callback) {
    if (!origin || env.allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new ApiError(403, 'This origin is not allowed.'));
  },
});

export function requireTrustedOrigin(req, _res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.get('origin');
  if (origin && !env.allowedOrigins.includes(origin)) return next(new ApiError(403, 'This origin is not allowed.'));
  next();
}
