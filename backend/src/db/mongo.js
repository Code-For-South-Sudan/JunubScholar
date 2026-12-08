import mongoose from 'mongoose';
import { env } from '../config/env.js';

export async function connectDatabase() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 8000, maxPoolSize: 10 });
  console.info(`Connected to MongoDB database "${mongoose.connection.name}".`);
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}

export async function pingDatabase() {
  if (!mongoose.connection.db) throw new Error('MongoDB is not connected.');
  await mongoose.connection.db.admin().ping();
}
