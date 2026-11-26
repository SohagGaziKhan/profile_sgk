import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import config from '../config/app.config.js';

export const sha256 = (value) => crypto.createHash('sha256').update(String(value)).digest('hex');
export const randomToken = (bytes = 32) => crypto.randomBytes(bytes).toString('base64url');
export const randomId = (bytes = 12) => crypto.randomBytes(bytes).toString('hex');

export function timingSafeEqualStr(a, b) {
  const ba = Buffer.from(String(a ?? ''));
  const bb = Buffer.from(String(b ?? ''));
  if (ba.length !== bb.length) {
    crypto.timingSafeEqual(ba, ba); // keep timing roughly constant
    return false;
  }
  return crypto.timingSafeEqual(ba, bb);
}

export function signAccessToken({ adminId, sessionId, role }) {
  return jwt.sign({ sid: sessionId, role }, config.auth.accessSecret, {
    subject: String(adminId),
    expiresIn: config.auth.accessTtl,
    algorithm: 'HS256',
    issuer: 'portfolio-api',
    audience: 'portfolio-admin',
  });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, config.auth.accessSecret, {
    algorithms: ['HS256'],
    issuer: 'portfolio-api',
    audience: 'portfolio-admin',
  });
}

/** CSRF token bound to the session: HMAC(sessionId). Cannot be forged by cookie injection. */
export function csrfTokenFor(sessionId) {
  return crypto.createHmac('sha256', config.auth.refreshSecret).update(`csrf:${sessionId}`).digest('base64url');
}

export function hashIp(ip = '') {
  return crypto.createHmac('sha256', config.ipHashSecret).update(String(ip)).digest('hex').slice(0, 32);
}
