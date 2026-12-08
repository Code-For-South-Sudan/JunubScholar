import express from 'express';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { pingDatabase } from './db/mongo.js';
import { authRouter } from './routes/auth.routes.js';
import { scholarshipRouter } from './routes/scholarship.routes.js';
import { studentRouter } from './routes/student.routes.js';
import { adminRouter } from './routes/admin.routes.js';
import { mediaRouter } from './routes/media.routes.js';
import { corsOptions, requireTrustedOrigin, securityHeaders } from './middleware/security.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export const app = express();
app.disable('x-powered-by');
app.set('trust proxy', env.nodeEnv === 'production' ? 1 : false);
app.use(securityHeaders);
app.use(corsOptions);
app.use(requireTrustedOrigin);
app.use(express.json({ limit: '1mb', type: 'application/json' }));
app.use(cookieParser());

app.get('/health', async (_req, res) => {
  await pingDatabase();
  res.json({ status: 'ok', service: 'junubscholar-api', database: 'connected' });
});

app.use(`${env.apiBasePath}/media`, mediaRouter);
app.use(`${env.apiBasePath}/auth`, authRouter);
app.use(`${env.apiBasePath}/scholarships`, scholarshipRouter);
app.use(`${env.apiBasePath}/students`, studentRouter);
app.use(`${env.apiBasePath}/admin`, adminRouter);

app.use(notFoundHandler);
app.use(errorHandler);
