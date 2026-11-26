import config from './app.config.js';

export const loggerConfig = {
  level: config.logging.level,
  file: config.logging.file,
  // Paths pino redacts in addition to the deep sanitizer
  redact: [
    'req.headers.authorization',
    'req.headers.cookie',
    'req.headers["x-csrf-token"]',
    'res.headers["set-cookie"]',
    '*.password',
    '*.passwordHash',
    '*.token',
    '*.refreshToken',
    '*.accessToken',
  ],
};
