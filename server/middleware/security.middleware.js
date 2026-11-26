import helmet from 'helmet';
import cors from 'cors';
import config from '../config/app.config.js';
import { stripMongoOperators } from '../utils/sanitize.util.js';

// Strict CSP for a JSON API: nothing may be loaded or framed from API responses.
const strictHelmet = helmet({
  contentSecurityPolicy: { useDefaults: false, directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"], baseUri: ["'none'"], formAction: ["'none'"] } },
  crossOriginResourcePolicy: { policy: 'same-site' },
  referrerPolicy: { policy: 'no-referrer' },
  hsts: config.isProd ? { maxAge: 31536000, includeSubDomains: true, preload: false } : false,
});
// Swagger UI needs inline scripts/styles; only mounted on /api/docs and only when enabled.
const docsHelmet = helmet({ contentSecurityPolicy: false, hsts: false });

export const securityHeaders = (req, res, next) =>
  (req.path.startsWith('/api/docs') ? docsHelmet : strictHelmet)(req, res, next);

export const corsMiddleware = cors({
  origin(origin, cb) {
    // Requests without an Origin header (curl, server-to-server, same-origin) are not subject to CORS.
    if (!origin) return cb(null, true);
    return cb(null, config.cors.origins.includes(origin.replace(/\/$/, '')));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-Request-Id'],
  exposedHeaders: ['X-Request-Id', 'RateLimit-Limit', 'RateLimit-Remaining', 'RateLimit-Reset'],
  maxAge: 600,
});

/** Removes Mongo operator keys ($where, $ne, a.b ...) from body, query and params before anything reads them. */
export function mongoSanitize(req, _res, next) {
  stripMongoOperators(req.body);
  stripMongoOperators(req.query);
  stripMongoOperators(req.params);
  next();
}

export function noStore(_req, res, next) {
  res.setHeader('Cache-Control', 'no-store');
  next();
}
