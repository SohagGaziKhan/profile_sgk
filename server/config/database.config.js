import config from './app.config.js';

export const mongooseOptions = {
  maxPoolSize: config.isProd ? 20 : 10,
  minPoolSize: config.isProd ? 2 : 0,
  serverSelectionTimeoutMS: 10_000,
  socketTimeoutMS: 45_000,
  autoIndex: !config.isProd, // in production, build indexes via `npm run migrate`
};

export const databaseUri = config.mongoUri;
