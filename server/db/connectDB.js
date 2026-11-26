import mongoose from 'mongoose';
import { mongooseOptions, databaseUri } from '../config/database.config.js';
import logger from '../logging/logger.js';

mongoose.set('strictQuery', true);
let listenersAttached = false;

export async function connectDB(uri = databaseUri, { retries = 5, delayMs = 2000 } = {}) {
  if (!listenersAttached) {
    mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'));
    mongoose.connection.on('reconnected', () => logger.info('MongoDB reconnected'));
    mongoose.connection.on('error', (err) => logger.error({ err }, 'MongoDB connection error'));
    listenersAttached = true;
  }
  for (let attempt = 1; ; attempt += 1) {
    try {
      await mongoose.connect(uri, mongooseOptions);
      logger.info({ db: mongoose.connection.name }, 'MongoDB connected');
      return mongoose.connection;
    } catch (err) {
      if (attempt >= retries) throw err;
      logger.warn({ attempt, retries }, 'MongoDB connection failed; retrying');
      // eslint-disable-next-line no-await-in-loop
      await new Promise((r) => setTimeout(r, delayMs * attempt));
    }
  }
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
