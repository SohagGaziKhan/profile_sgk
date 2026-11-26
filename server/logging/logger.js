import pino from 'pino';
import { loggerConfig } from '../config/logger.config.js';
import { serializers, formatters } from './logFormatter.js';
import { createDestination } from './logTransport.js';

const logger = pino(
  {
    level: loggerConfig.level,
    redact: { paths: loggerConfig.redact, censor: '[REDACTED]' },
    serializers,
    formatters,
    base: { service: 'portfolio-api' },
    timestamp: pino.stdTimeFunctions.isoTime,
  },
  createDestination(loggerConfig.file),
);

export default logger;
