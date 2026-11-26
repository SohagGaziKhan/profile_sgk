import { sanitizeForLog } from './logSanitizer.js';

// pino serializers. Request bodies are intentionally NOT logged.
export const serializers = {
  req(req) {
    return {
      id: req.id,
      method: req.method,
      url: (req.originalUrl || req.url || '').split('?')[0],
      remoteAddress: req.ip,
    };
  },
  res(res) {
    return { statusCode: res.statusCode };
  },
  err(err) {
    if (!err) return err;
    return {
      type: err.name,
      message: err.message,
      statusCode: err.statusCode,
      code: err.code,
      stack: err.stack, // logs are internal; stacks are never sent to API clients
    };
  },
  meta: (m) => sanitizeForLog(m),
};

export const formatters = {
  level: (label) => ({ level: label }),
};
