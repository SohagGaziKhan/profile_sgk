import rateLimit from 'express-rate-limit';
import config from '../config/app.config.js';
import { sendError } from '../helpers/response.helper.js';

export function createLimiter({ windowMs = config.rateLimit.windowMs, max, skipSuccessfulRequests = false, message = 'Too many requests, please try again later' }) {
  return rateLimit({
    windowMs,
    limit: max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skipSuccessfulRequests,
    handler: (_req, res) => sendError(res, { status: 429, message }),
  });
}

export const apiLimiter = createLimiter({ max: config.rateLimit.global });
// Failed attempts count; successful logins do not.
export const loginLimiter = createLimiter({ max: config.rateLimit.auth, skipSuccessfulRequests: true, message: 'Too many login attempts, please try again later' });
export const authLimiter = createLimiter({ max: config.rateLimit.auth * 3 });
export const passwordResetLimiter = createLimiter({ max: 5, windowMs: 60 * 60 * 1000, message: 'Too many password reset requests, please try again later' });
export const contactLimiter = createLimiter({ max: config.rateLimit.contact, windowMs: 60 * 60 * 1000, message: 'Too many messages sent, please try again later' });
export const uploadLimiter = createLimiter({ max: config.rateLimit.upload });
