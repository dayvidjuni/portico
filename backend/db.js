import mongoose from 'mongoose';
import { mongoUri } from './config.js';

export function connectDatabase(uri = mongoUri, options = {}) {
  return mongoose.connect(uri, { serverSelectionTimeoutMS: 4500, ...options });
}
