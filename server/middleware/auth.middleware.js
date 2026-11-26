import Admin from '../model/admin.model.js';
import { ApiError } from '../utils/ApiError.util.js';
import { asyncHandler } from '../utils/asyncHandler.util.js';
import { verifyAccessToken, csrfTokenFor, timingSafeEqualStr } from '../utils/token.util.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Authenticates from `Authorization: Bearer` or the HttpOnly `access_token` cookie, then checks the server-side session.
 * Cookie-authenticated unsafe requests must also carry a session-bound CSRF token in `X-CSRF-Token`.
 * Roles always come from the database, never from the token body or the client.
 * Throws ApiError on failure.
 */
export async function authenticate(req, { enforceCsrf = true } = {}) {
  const header = req.headers.authorization;
  let token;
  let viaCookie = false;
  if (header && /^Bearer /i.test(header)) token = header.slice(7).trim();
  else if (req.cookies?.access_token) { token = req.cookies.access_token; viaCookie = true; }
  if (!token) throw ApiError.unauthorized();

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch {
    throw ApiError.unauthorized('Invalid or expired token');
  }

  const admin = await Admin.findById(payload.sub).select('+sessions');
  if (!admin) throw ApiError.unauthorized('Invalid or expired token');
  const session = admin.sessions.find((s) => s.sid === payload.sid && s.expiresAt > new Date());
  if (!session) throw ApiError.unauthorized('Session expired');

  if (enforceCsrf && viaCookie && !SAFE_METHODS.has(req.method)) {
    if (!timingSafeEqualStr(req.headers['x-csrf-token'], csrfTokenFor(session.sid))) {
      throw ApiError.forbidden('Invalid or missing CSRF token');
    }
  }
  return { admin, session };
}

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const { admin, session } = await authenticate(req);
  req.admin = { id: admin.id, email: admin.email, name: admin.name, role: admin.role, sessionId: session.sid };
  next();
});

export const requireSuperAdmin = (req, _res, next) => {
  if (req.admin?.role !== 'super_admin') return next(ApiError.forbidden());
  return next();
};

/** Use as router.use(...adminOnly) or per route. */
export const adminOnly = [requireAuth, requireSuperAdmin];
