import ContactMessage from '../model/contact.model.js';
import logger from '../logging/logger.js';
import { ApiError } from '../utils/ApiError.util.js';
import { hashIp } from '../utils/token.util.js';
import { escapeRegex } from '../utils/sanitize.util.js';
import { parsePagination, paginationMeta } from '../helpers/pagination.helper.js';
import { getSetting, setSetting } from './setting.service.js';
import { stripHtml } from '../utils/sanitize.util.js';

const URL_RX = /(https?:\/\/|www\.)\S+/gi;
const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;

/**
 * Anti-spam layers: validation (zod) -> rate limit (route) -> honeypot -> link limit -> duplicate suppression.
 * The caller always receives the same generic success so bots learn nothing about which layer caught them.
 */
export async function submit(data, { ip, userAgent }) {
  const form = await getSetting('contactForm');
  if (!form.enabled) throw new ApiError(503, 'The contact form is currently unavailable');

  if (data.website) {
    logger.debug('Contact submission dropped: honeypot filled');
    return { stored: false };
  }

  const ipHash = hashIp(ip);
  const message = stripHtml(data.message);
  const links = (message.match(URL_RX) || []).length;
  let status = 'new';
  let spamReason;
  if (links > form.maxLinksPerMessage) { status = 'spam'; spamReason = 'too_many_links'; }

  const dup = await ContactMessage.exists({ ipHash, message, createdAt: { $gte: new Date(Date.now() - DUPLICATE_WINDOW_MS) } });
  if (dup) return { stored: false };

  await ContactMessage.create({
    name: data.name, email: data.email, subject: data.subject || '', message,
    status, spamReason, ipHash, userAgent: userAgent?.slice(0, 200),
  });
  return { stored: true };
}

export async function list(query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = query.status ? { status: query.status } : { status: { $ne: 'spam' } }; // spam is hidden unless requested
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), 'i');
    filter.$or = [{ name: rx }, { email: rx }, { subject: rx }, { message: rx }];
  }
  const [items, total] = await Promise.all([
    ContactMessage.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    ContactMessage.countDocuments(filter),
  ]);
  return { items, meta: paginationMeta(total, page, limit) };
}

export async function get(id) {
  const m = await ContactMessage.findById(id).select('+spamReason').lean();
  if (!m) throw ApiError.notFound('Message not found');
  return m;
}

export async function setStatus(id, status) {
  const m = await ContactMessage.findByIdAndUpdate(id, { $set: { status, ...(status === 'read' ? { readAt: new Date() } : {}) } }, { new: true });
  if (!m) throw ApiError.notFound('Message not found');
  return m;
}

export async function remove(id) {
  const m = await ContactMessage.findByIdAndDelete(id);
  if (!m) throw ApiError.notFound('Message not found');
}

/** Public contact info honors the showEmail / showPhone switches. */
export async function getPublicInfo() {
  const i = await getSetting('contactInfo');
  const out = { address: i.address, mapUrl: i.mapUrl, availability: i.availability };
  if (i.showEmail && i.email) out.email = i.email;
  if (i.showPhone && i.phone) out.phone = i.phone;
  return out;
}
export const getAdminInfo = () => getSetting('contactInfo');
export const updateInfo = (data, adminId) => setSetting('contactInfo', data, adminId);
