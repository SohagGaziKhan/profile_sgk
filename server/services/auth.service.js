import bcrypt from 'bcryptjs';
import Admin from '../model/admin.model.js';
import config from '../config/app.config.js';
import logger from '../logging/logger.js';
import { ApiError } from '../utils/ApiError.util.js';
import { randomId, randomToken, sha256, signAccessToken, csrfTokenFor, timingSafeEqualStr } from '../utils/token.util.js';
import { sendPasswordResetEmail } from './mail.service.js';

const MAX_SESSIONS = 5;
// Compared against when the account does not exist, so response time does not reveal valid emails.
const DUMMY_HASH = bcrypt.hashSync('timing-equalizer-password', 10);

const hashPassword = (pw) => bcrypt.hash(pw, config.auth.bcryptRounds);

function issueTokens(admin, sid, secret) {
  return {
    accessToken: signAccessToken({ adminId: admin.id, sessionId: sid, role: admin.role }),
    refreshToken: `${sid}.${secret}`,
    csrfToken: csrfTokenFor(sid),
  };
}

async function createSession(admin, userAgent) {
  const sid = randomId(12);
  const secret = randomToken(32);
  const now = new Date();
  const live = admin.sessions.filter((s) => s.expiresAt > now);
  live.sort((a, b) => a.createdAt - b.createdAt);
  while (live.length >= MAX_SESSIONS) live.shift(); // drop oldest
  live.push({
    sid,
    tokenHash: sha256(secret),
    expiresAt: new Date(now.getTime() + config.auth.refreshTtlDays * 86400000),
    userAgent: userAgent?.slice(0, 200),
  });
  admin.sessions = live;
  admin.lastLoginAt = now;
  await admin.save();
  return issueTokens(admin, sid, secret);
}

export async function login({ email, password, userAgent }) {
  const admin = await Admin.findOne({ email }).select('+passwordHash +sessions');

  if (admin?.isLocked()) throw ApiError.tooMany('Account temporarily locked due to repeated failed logins. Try again later.');

  const valid = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);
  if (!admin || !valid) {
    if (admin) {
      // atomic increment prevents parallel guesses from bypassing the counter
      const updated = await Admin.findOneAndUpdate({ _id: admin._id }, { $inc: { failedLoginAttempts: 1 } }, { new: true });
      if (updated.failedLoginAttempts >= config.auth.maxLoginAttempts) {
        await Admin.updateOne({ _id: admin._id }, { $set: { lockUntil: new Date(Date.now() + config.auth.lockoutMinutes * 60000), failedLoginAttempts: 0 } });
        logger.warn({ adminId: admin.id }, 'Admin account locked after repeated failed logins');
      }
    }
    throw ApiError.unauthorized('Invalid email or password');
  }

  admin.failedLoginAttempts = 0;
  admin.lockUntil = null;
  const tokens = await createSession(admin, userAgent);
  return { admin, ...tokens };
}

const REFRESH_FORMAT = /^([a-f0-9]{24})\.([A-Za-z0-9_-]{43})$/;
export const parseRefreshToken = (raw) => {
  const m = typeof raw === 'string' ? REFRESH_FORMAT.exec(raw) : null;
  return m ? { sid: m[1], secret: m[2] } : null;
};

/** Rotates the refresh token. Presenting an already-rotated token revokes ALL sessions (theft detection). */
export async function refresh(rawToken, userAgent) {
  const parsed = parseRefreshToken(rawToken);
  if (!parsed) throw ApiError.unauthorized('Invalid refresh token');
  const admin = await Admin.findOne({ 'sessions.sid': parsed.sid }).select('+sessions');
  if (!admin) throw ApiError.unauthorized('Invalid refresh token');
  const session = admin.sessions.find((s) => s.sid === parsed.sid);

  if (!session || session.expiresAt <= new Date()) throw ApiError.unauthorized('Session expired');
  if (!timingSafeEqualStr(sha256(parsed.secret), session.tokenHash)) {
    logger.warn({ adminId: admin.id }, 'Refresh token reuse detected; revoking all sessions');
    admin.sessions = [];
    await admin.save();
    throw ApiError.unauthorized('Invalid refresh token');
  }

  const secret = randomToken(32);
  session.tokenHash = sha256(secret);
  session.lastUsedAt = new Date();
  session.expiresAt = new Date(Date.now() + config.auth.refreshTtlDays * 86400000);
  if (userAgent) session.userAgent = userAgent.slice(0, 200);
  await admin.save();
  return { admin, ...issueTokens(admin, session.sid, secret) };
}

export async function logout(rawToken, fallbackSid) {
  const sid = parseRefreshToken(rawToken)?.sid ?? fallbackSid;
  if (!sid || !/^[a-f0-9]{24}$/.test(sid)) return;
  await Admin.updateOne({ 'sessions.sid': sid }, { $pull: { sessions: { sid } } });
}

export async function changePassword(adminId, currentPassword, newPassword, currentSid) {
  const admin = await Admin.findById(adminId).select('+passwordHash +sessions');
  if (!admin) throw ApiError.unauthorized();
  if (!(await bcrypt.compare(currentPassword, admin.passwordHash))) throw ApiError.unprocessable('Validation failed', [{ path: 'currentPassword', message: 'Current password is incorrect' }]);
  admin.passwordHash = await hashPassword(newPassword);
  admin.passwordChangedAt = new Date();
  admin.sessions = admin.sessions.filter((s) => s.sid === currentSid); // sign out every other device
  await admin.save();
}

/** Always resolves; never reveals whether the email exists. */
export async function requestPasswordReset(email) {
  const admin = await Admin.findOne({ email }).select('+resetTokenHash +resetTokenExpires');
  if (!admin) return;
  const token = randomToken(32);
  admin.resetTokenHash = sha256(token);
  admin.resetTokenExpires = new Date(Date.now() + config.auth.resetTtlMinutes * 60000);
  await admin.save();
  await sendPasswordResetEmail(admin.email, token);
}

export async function resetPassword(token, newPassword) {
  const admin = await Admin.findOne({ resetTokenHash: sha256(token), resetTokenExpires: { $gt: new Date() } }).select('+resetTokenHash +resetTokenExpires +sessions');
  if (!admin) throw ApiError.badRequest('Reset token is invalid or has expired');
  admin.passwordHash = await hashPassword(newPassword);
  admin.passwordChangedAt = new Date();
  admin.resetTokenHash = undefined;
  admin.resetTokenExpires = undefined;
  admin.failedLoginAttempts = 0;
  admin.lockUntil = null;
  admin.sessions = []; // force re-login everywhere
  await admin.save();
  return admin;
}

export { hashPassword };
