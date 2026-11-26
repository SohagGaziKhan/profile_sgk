import config from '../config/app.config.js';
import { asyncHandler } from '../utils/asyncHandler.util.js';
import { ApiError } from '../utils/ApiError.util.js';
import { sendSuccess } from '../helpers/response.helper.js';
import { csrfTokenFor, timingSafeEqualStr, hashIp } from '../utils/token.util.js';
import { authenticate } from '../middleware/auth.middleware.js';
import * as auth from '../services/auth.service.js';
import { recordAudit } from '../services/audit.service.js';

const base = { secure: config.cookies.secure, sameSite: config.cookies.sameSite, domain: config.cookies.domain };
const REFRESH_PATH = '/api/v1/auth';

function setAuthCookies(res, { accessToken, refreshToken, csrfToken }) {
  res.cookie('access_token', accessToken, { ...base, httpOnly: true, path: '/', maxAge: config.auth.accessTtlMs });
  res.cookie('refresh_token', refreshToken, { ...base, httpOnly: true, path: REFRESH_PATH, maxAge: config.auth.refreshTtlDays * 86400000 });
  // Readable by the frontend so it can echo it in X-CSRF-Token (it is bound to the session, so it is useless without the session cookies)
  res.cookie('csrf_token', csrfToken, { ...base, httpOnly: false, path: '/', maxAge: config.auth.refreshTtlDays * 86400000 });
}

function clearAuthCookies(res) {
  res.clearCookie('access_token', { ...base, path: '/' });
  res.clearCookie('refresh_token', { ...base, path: REFRESH_PATH });
  res.clearCookie('csrf_token', { ...base, path: '/' });
}

export const login = asyncHandler(async (req, res) => {
  try {
    const result = await auth.login({ ...req.body, userAgent: req.headers['user-agent'] });
    setAuthCookies(res, result);
    await recordAudit({ adminId: result.admin.id, action: 'auth.login', resourceType: 'auth', resourceId: result.admin.id, requestId: req.id, metadata: { ipHash: hashIp(req.ip) } });
    sendSuccess(res, {
      message: 'Login successful',
      // accessToken in the body is for non-browser API clients; browsers should rely on the HttpOnly cookie
      data: { admin: result.admin.toJSON(), csrfToken: result.csrfToken, accessToken: result.accessToken },
    });
  } catch (err) {
    if (err instanceof ApiError && [401, 429].includes(err.statusCode)) {
      await recordAudit({ actorType: 'anonymous', action: 'auth.login', resourceType: 'auth', requestId: req.id, result: 'failure', statusCode: err.statusCode, metadata: { ipHash: hashIp(req.ip) } });
    }
    throw err;
  }
});

export const refresh = asyncHandler(async (req, res) => {
  const fromBody = typeof req.body?.refreshToken === 'string';
  const raw = fromBody ? req.body.refreshToken : req.cookies?.refresh_token;
  if (!raw) throw ApiError.unauthorized('Refresh token missing');

  const parsed = auth.parseRefreshToken(raw);
  if (!fromBody) {
    // Cookie-based refresh is a state-changing, cookie-authenticated request: require the CSRF token
    if (!parsed || !timingSafeEqualStr(req.headers['x-csrf-token'], csrfTokenFor(parsed.sid))) {
      throw ApiError.forbidden('Invalid or missing CSRF token');
    }
  }
  try {
    const result = await auth.refresh(raw, req.headers['user-agent']);
    setAuthCookies(res, result);
    sendSuccess(res, { message: 'Token refreshed', data: { csrfToken: result.csrfToken, accessToken: result.accessToken, ...(fromBody ? { refreshToken: result.refreshToken } : {}) } });
  } catch (err) {
    if (!fromBody) clearAuthCookies(res);
    throw err;
  }
});

export const logout = asyncHandler(async (req, res) => {
  const raw = req.cookies?.refresh_token || req.body?.refreshToken;
  const parsed = auth.parseRefreshToken(raw);
  if (req.cookies?.refresh_token && parsed && !req.body?.refreshToken) {
    if (!timingSafeEqualStr(req.headers['x-csrf-token'], csrfTokenFor(parsed.sid))) throw ApiError.forbidden('Invalid or missing CSRF token');
  }
  await auth.logout(raw);
  clearAuthCookies(res);
  await recordAudit({ actorType: parsed ? 'admin' : 'anonymous', action: 'auth.logout', resourceType: 'auth', requestId: req.id });
  sendSuccess(res, { message: 'Logged out', data: null });
});

export const status = asyncHandler(async (req, res) => {
  try {
    const { admin, session } = await authenticate(req, { enforceCsrf: false });
    sendSuccess(res, { data: { authenticated: true, admin: admin.toJSON(), csrfToken: csrfTokenFor(session.sid) }, message: 'Authenticated' });
  } catch {
    sendSuccess(res, { data: { authenticated: false }, message: 'Not authenticated' });
  }
});

export const changePassword = asyncHandler(async (req, res) => {
  await auth.changePassword(req.admin.id, req.body.currentPassword, req.body.newPassword, req.admin.sessionId);
  sendSuccess(res, { message: 'Password changed. Other sessions were signed out.', data: null });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  await auth.requestPasswordReset(req.body.email);
  await recordAudit({ actorType: 'anonymous', action: 'auth.password_reset_requested', resourceType: 'auth', requestId: req.id });
  sendSuccess(res, { message: 'If that account exists, a reset link has been sent.', data: null });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const admin = await auth.resetPassword(req.body.token, req.body.newPassword);
  await recordAudit({ adminId: admin.id, action: 'auth.password_reset', resourceType: 'auth', resourceId: admin.id, requestId: req.id });
  clearAuthCookies(res);
  sendSuccess(res, { message: 'Password has been reset. Please sign in.', data: null });
});
