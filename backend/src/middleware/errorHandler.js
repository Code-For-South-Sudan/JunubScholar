import { ZodError } from 'zod';
import { ApiError } from '../errors/ApiError.js';
import { env } from '../config/env.js';

export function notFoundHandler(_req, _res, next) {
  next(new ApiError(404, 'The requested resource was not found.'));
}

export function errorHandler(error, _req, res, _next) {
  if (error?.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ message: 'This file is too large. Choose a smaller image or video.' });
  if (error?.name === 'MulterError') return res.status(400).json({ message: 'Choose one supported image or video file.' });
  if (error instanceof ZodError) {
    return res.status(400).json({ message: 'Please check the submitted fields.' });
  }
  if (error?.name === 'ValidationError') return res.status(400).json({ message: 'Please check the submitted fields.' });
  if (error?.code === 11000) return res.status(409).json({ message: 'A record with those details already exists.' });
  if (error?.name === 'CastError') return res.status(400).json({ message: 'Invalid record identifier.' });
  if (error instanceof ApiError) {
    return res.status(error.status).json({ message: error.message, ...(error.details ? { details: error.details } : {}) });
  }
  if (env.nodeEnv !== 'production') console.error(error);
  return res.status(500).json({ message: 'Something went wrong. Please try again later.' });
}
