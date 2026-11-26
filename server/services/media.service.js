import crypto from 'node:crypto';
import path from 'node:path';
import sharp from 'sharp';
import { fileTypeFromBuffer } from 'file-type';
import Media from '../model/media.model.js';
import Profile from '../model/profile.model.js';
import Project from '../model/project.model.js';
import Blog from '../model/blog.model.js';
import Certification from '../model/certification.model.js';
import Research from '../model/research.model.js';
import Seo from '../model/seo.model.js';
import storage from './storage/index.js';
import logger from '../logging/logger.js';
import { ApiError } from '../utils/ApiError.util.js';
import { randomId } from '../utils/token.util.js';
import { escapeRegex, stripHtml } from '../utils/sanitize.util.js';
import { parsePagination, paginationMeta } from '../helpers/pagination.helper.js';
import { runInTransaction } from '../db/transaction.js';

// Allowlists keyed by the type detected from the file's CONTENT (magic bytes), never the client-provided MIME or filename.
const IMAGE_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };
const DOC_TYPES = { 'application/pdf': 'pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx' };
const ALLOWED = { image: IMAGE_TYPES, document: DOC_TYPES, resume: DOC_TYPES };

const safeName = (n = '') => stripHtml(path.basename(String(n)).replace(/[\u0000-\u001f\u007f]/g, '')).slice(0, 200);

async function processImage(buffer, mime) {
  try {
    let pipeline = sharp(buffer, { limitInputPixels: 50_000_000, animated: mime === 'image/gif', failOn: 'error' })
      .rotate() // honor EXIF orientation, then metadata (GPS etc.) is dropped by re-encoding
      .resize({ width: 2560, height: 2560, fit: 'inside', withoutEnlargement: true });
    if (mime === 'image/jpeg') pipeline = pipeline.jpeg({ quality: 85, mozjpeg: true });
    else if (mime === 'image/png') pipeline = pipeline.png({ compressionLevel: 9 });
    else if (mime === 'image/webp') pipeline = pipeline.webp({ quality: 85 });
    else pipeline = pipeline.gif();
    const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });
    return { buffer: data, width: info.width, height: info.height };
  } catch {
    throw ApiError.unprocessable('Image could not be processed; the file is corrupt or not a valid image');
  }
}

/** Validates content, re-encodes images, stores the file and creates the Media record. */
export async function storeUpload({ file, kind, adminId, altText = '', title = '' }) {
  if (!file?.buffer?.length) throw ApiError.unprocessable('Validation failed', [{ path: 'file', message: 'A non-empty file is required' }]);

  const detected = await fileTypeFromBuffer(file.buffer);
  const ext = detected && ALLOWED[kind][detected.mime];
  if (!detected || !ext) {
    throw ApiError.unprocessable('Unsupported or unrecognized file content', [{ path: 'file', message: `Allowed for "${kind}": ${Object.values(ALLOWED[kind]).join(', ')}` }]);
  }

  let buffer = file.buffer;
  let width;
  let height;
  if (kind === 'image') ({ buffer, width, height } = await processImage(file.buffer, detected.mime));

  const d = new Date();
  const key = `${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${randomId(16)}.${ext}`;
  const saved = await storage.save({ key, buffer, mimeType: detected.mime });

  try {
    return await Media.create({
      kind, originalName: safeName(file.originalname), storageKey: key, driver: storage.name, url: saved.url,
      mimeType: detected.mime, extension: ext, size: buffer.length, checksum: crypto.createHash('sha256').update(buffer).digest('hex'),
      width, height, altText: kind === 'image' ? altText : '', title, uploadedBy: adminId,
    });
  } catch (err) {
    await storage.delete(key).catch(() => {});
    throw err;
  }
}

export const upload = (args) => storeUpload(args);

/** Replaces the resume atomically: new media + profile.resumeUrl + removal of the previous resume record. */
export async function replaceResume({ file, adminId, title }) {
  const media = await storeUpload({ file, kind: 'resume', adminId, title });
  let oldKeys = [];
  try {
    await runInTransaction(async (session) => {
      const profile = await Profile.findOne({ key: 'main' }).session(session);
      const previousUrl = profile?.resumeUrl;
      if (profile) {
        profile.resumeUrl = media.url;
        await profile.save({ session });
      }
      const old = await Media.find({ kind: 'resume', _id: { $ne: media._id } }).session(session);
      oldKeys = old.map((m) => m.storageKey);
      if (old.length) await Media.deleteMany({ _id: { $in: old.map((m) => m._id) } }, { session });
      return previousUrl;
    });
  } catch (err) {
    await Media.deleteOne({ _id: media._id }).catch(() => {});
    await storage.delete(media.storageKey).catch(() => {});
    throw err;
  }
  // Storage deletion happens after the database commit; failures only leave an orphan file, never a dangling reference.
  await Promise.all(oldKeys.map((k) => storage.delete(k).catch((err) => logger.warn({ err, key: k }, 'Failed to delete old resume file'))));
  const profileLinked = Boolean(await Profile.exists({ key: 'main', resumeUrl: media.url }));
  return { media, profileLinked };
}

/* ---------- usage tracking ---------- */

const USAGE_SOURCES = [
  { resource: 'profile', model: Profile, fields: ['profileImage', 'resumeUrl'] },
  { resource: 'project', model: Project, fields: ['featuredImage', 'gallery.url', 'seo.ogImage'] },
  { resource: 'blog', model: Blog, fields: ['featuredImage', 'ogImage', 'content.url'], containsFields: ['content'] },
  { resource: 'certification', model: Certification, fields: ['certificateImage'] },
  { resource: 'research', model: Research, fields: ['documents.url'] },
  { resource: 'seo', model: Seo, fields: ['config.ogImage'] },
];

export async function getUsage(media) {
  const rx = new RegExp(escapeRegex(media.url));
  const usage = [];
  await Promise.all(USAGE_SOURCES.map(async ({ resource, model, fields, containsFields = [] }) => {
    const or = [...fields.map((f) => ({ [f]: media.url })), ...containsFields.map((f) => ({ [f]: { $regex: rx } }))];
    const docs = await model.find({ $or: or }).select('_id').limit(25).lean();
    docs.forEach((d) => usage.push({ resource, id: String(d._id) }));
  }));
  return usage;
}

/* ---------- management ---------- */

export async function list(query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {};
  if (query.kind) filter.kind = query.kind;
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), 'i');
    filter.$or = [{ originalName: rx }, { title: rx }, { altText: rx }];
  }
  const [items, total] = await Promise.all([Media.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(), Media.countDocuments(filter)]);
  return { items, meta: paginationMeta(total, page, limit) };
}

export async function get(id) {
  const media = await Media.findById(id).lean();
  if (!media) throw ApiError.notFound('Media not found');
  return { ...media, usage: await getUsage(media) };
}

export async function updateMeta(id, data) {
  const media = await Media.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });
  if (!media) throw ApiError.notFound('Media not found');
  return media;
}

export async function remove(id, { force = false } = {}) {
  const media = await Media.findById(id);
  if (!media) throw ApiError.notFound('Media not found');
  const usage = await getUsage(media);
  if (usage.length && !force) {
    throw ApiError.conflict('Media is still in use. Pass ?force=true to delete anyway.', usage.map((u) => ({ path: `${u.resource}/${u.id}`, message: 'References this file' })));
  }
  await media.deleteOne();
  await storage.delete(media.storageKey).catch((err) => logger.warn({ err, key: media.storageKey }, 'Failed to delete file from storage'));
  return media;
}
