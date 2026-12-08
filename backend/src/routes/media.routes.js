import { Router } from 'express';
import mongoose from 'mongoose';
import { ApiError } from '../errors/ApiError.js';

export const mediaRouter = Router();

mediaRouter.get('/:id', async (req, res, next) => {
  if (!/^[a-f\d]{24}$/i.test(req.params.id)) throw new ApiError(404, 'Media was not found.');
  const id = new mongoose.Types.ObjectId(req.params.id);
  const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'scholarshipMedia' });
  const [file] = await bucket.find({ _id: id }).limit(1).toArray();
  if (!file || !['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm'].includes(file.metadata?.contentType)) {
    throw new ApiError(404, 'Media was not found.');
  }
  res.set({
    'Content-Type': file.metadata.contentType,
    'Content-Length': String(file.length),
    'Content-Disposition': 'inline',
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
    'Accept-Ranges': 'none',
  });
  const download = bucket.openDownloadStream(id);
  download.on('error', next);
  download.pipe(res);
});
