import config from '../config/app.config.js';
import logger from '../logging/logger.js';

let transporter;
async function getTransporter() {
  if (transporter !== undefined) return transporter;
  if (!config.mail.host) { transporter = null; return null; }
  try {
    const { default: nodemailer } = await import('nodemailer');
    transporter = nodemailer.createTransport({
      host: config.mail.host,
      port: config.mail.port,
      secure: config.mail.port === 465,
      auth: config.mail.user ? { user: config.mail.user, pass: config.mail.pass } : undefined,
    });
  } catch (err) {
    logger.error({ err }, 'SMTP configured but nodemailer is not installed');
    transporter = null;
  }
  return transporter;
}

export async function sendMail({ to, subject, text }) {
  const t = await getTransporter();
  if (!t) return false;
  await t.sendMail({ from: config.mail.from || 'no-reply@localhost', to, subject, text });
  return true;
}

export async function sendPasswordResetEmail(email, token) {
  const link = `${config.clientUrl}/admin/reset-password?token=${encodeURIComponent(token)}`;
  const sent = await sendMail({
    to: email,
    subject: 'Reset your admin password',
    text: `A password reset was requested for your admin account.\n\nReset link (valid for ${config.auth.resetTtlMinutes} minutes):\n${link}\n\nIf you did not request this, ignore this email.`,
  }).catch((err) => { logger.error({ err }, 'Failed to send password reset email'); return false; });

  if (!sent) {
    if (config.isProd) logger.warn('Password reset requested but no SMTP transport is configured; no email was sent');
    else if (!config.isTest) logger.info({ resetLink: link }, 'DEV ONLY: password reset link (no SMTP configured)');
  }
  return sent;
}
