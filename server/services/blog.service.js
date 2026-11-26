import Blog from '../model/blog.model.js';
import Category from '../model/category.model.js';
import { ApiError } from '../utils/ApiError.util.js';
import { generateUniqueSlug } from '../utils/slug.util.js';
import { sanitizeRichHtml, htmlToPlainText, escapeRegex } from '../utils/sanitize.util.js';
import { blocksSchema } from '../validators/blog.validator.js';
import { parsePagination, paginationMeta, parseSort } from '../helpers/pagination.helper.js';
import { recordAudit } from './audit.service.js';
import logger from '../logging/logger.js';

const publicFilter = () => ({ status: 'published', publishedAt: { $lte: new Date() } });
const PUBLIC_POPULATE = [{ path: 'category', select: 'name slug' }, { path: 'author', select: 'name' }]; // never expose admin email

/* ---------- content handling ---------- */

function blocksToText(blocks) {
  return blocks
    .map((b) => {
      switch (b.type) {
        case 'paragraph': case 'heading': case 'quote': return b.text;
        case 'list': return b.items.join(' ');
        case 'link': return b.label;
        case 'code': return b.code;
        case 'image': return b.caption || b.alt || '';
        default: return '';
      }
    })
    .join(' ');
}

export function prepareContent(format, content) {
  let stored;
  let plainText;
  if (format === 'blocks') {
    const parsed = blocksSchema.safeParse(content);
    if (!parsed.success) {
      throw ApiError.unprocessable('Validation failed', parsed.error.issues.map((i) => ({ path: ['content', ...i.path].join('.'), message: i.message })));
    }
    stored = parsed.data;
    plainText = blocksToText(stored).replace(/\s+/g, ' ').trim();
  } else {
    if (typeof content !== 'string') throw ApiError.unprocessable('Validation failed', [{ path: 'content', message: 'HTML content must be a string' }]);
    stored = sanitizeRichHtml(content);
    plainText = htmlToPlainText(stored);
  }
  if (!plainText && format === 'html') throw ApiError.unprocessable('Validation failed', [{ path: 'content', message: 'Content is empty after sanitization' }]);
  const words = plainText ? plainText.split(/\s+/).length : 0;
  return { content: stored, plainText, readingTime: Math.max(1, Math.ceil(words / 200)) };
}

function applyStatus(payload, existing) {
  const status = payload.status ?? existing?.status ?? 'draft';
  if (status === 'published') {
    payload.status = 'published';
    payload.scheduledAt = null;
    payload.publishedAt = existing?.publishedAt ?? new Date();
  } else if (status === 'scheduled') {
    const at = payload.scheduledAt ?? existing?.scheduledAt;
    if (!at || new Date(at).getTime() <= Date.now()) {
      throw ApiError.unprocessable('Validation failed', [{ path: 'scheduledAt', message: 'A future scheduledAt is required for scheduled posts' }]);
    }
    payload.status = 'scheduled';
    payload.scheduledAt = at;
  } else {
    payload.status = 'draft'; // unpublish / save draft
    payload.scheduledAt = null;
  }
}

async function assertCategory(id) {
  if (id && !(await Category.exists({ _id: id }))) {
    throw ApiError.unprocessable('Referenced record does not exist', [{ path: 'category', message: 'Category not found' }]);
  }
}

/* ---------- admin operations ---------- */

export async function createBlog(data, adminId) {
  const { content, contentFormat = 'html', slug, ...rest } = data;
  await assertCategory(rest.category);
  const prepared = prepareContent(contentFormat, content);

  let finalSlug = slug;
  if (finalSlug) {
    if (await Blog.exists({ slug: finalSlug })) throw ApiError.conflict('Slug already in use', [{ path: 'slug', message: 'Must be unique' }]);
  } else {
    finalSlug = await generateUniqueSlug(Blog, rest.title);
  }

  const payload = { ...rest, contentFormat, ...prepared, slug: finalSlug, author: adminId };
  applyStatus(payload, null);
  return Blog.create(payload);
}

export async function updateBlog(id, data) {
  const doc = await Blog.findById(id);
  if (!doc) throw ApiError.notFound('Blog not found');
  const { content, contentFormat, slug, ...rest } = data;
  await assertCategory(rest.category);

  const payload = { ...rest };
  if (contentFormat && contentFormat !== doc.contentFormat && content === undefined) {
    throw ApiError.unprocessable('Validation failed', [{ path: 'content', message: 'Provide content when changing contentFormat' }]);
  }
  if (content !== undefined) {
    Object.assign(payload, prepareContent(contentFormat ?? doc.contentFormat, content), { contentFormat: contentFormat ?? doc.contentFormat });
  }
  if (slug && slug !== doc.slug) {
    if (await Blog.exists({ slug, _id: { $ne: doc._id } })) throw ApiError.conflict('Slug already in use', [{ path: 'slug', message: 'Must be unique' }]);
    payload.slug = slug;
  }
  if (payload.status !== undefined || payload.scheduledAt !== undefined) applyStatus(payload, doc);
  doc.set(payload);
  await doc.save();
  return doc;
}

export async function deleteBlog(id) {
  const doc = await Blog.findByIdAndDelete(id);
  if (!doc) throw ApiError.notFound('Blog not found');
  return doc;
}

export async function publishBlog(id) {
  const doc = await Blog.findById(id);
  if (!doc) throw ApiError.notFound('Blog not found');
  const payload = { status: 'published' };
  applyStatus(payload, doc);
  doc.set(payload);
  return doc.save();
}

export async function unpublishBlog(id) {
  const doc = await Blog.findById(id);
  if (!doc) throw ApiError.notFound('Blog not found');
  const payload = { status: 'draft' };
  applyStatus(payload, doc);
  doc.set(payload);
  return doc.save();
}

export async function scheduleBlog(id, scheduledAt) {
  const doc = await Blog.findById(id);
  if (!doc) throw ApiError.notFound('Blog not found');
  const payload = { status: 'scheduled', scheduledAt };
  applyStatus(payload, doc);
  doc.set(payload);
  return doc.save();
}

export async function listAdmin(query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {};
  if (query.status) filter.status = query.status;
  if (query.featured !== undefined) filter.isFeatured = query.featured;
  if (query.tag) filter.tags = query.tag;
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), 'i');
    filter.$or = [{ title: rx }, { shortDescription: rx }, { tags: rx }];
  }
  const sort = parseSort(query.sort, ['createdAt', 'updatedAt', 'publishedAt', 'title'], { createdAt: -1 });
  const [items, total] = await Promise.all([
    Blog.find(filter).select('-content').sort(sort).skip(skip).limit(limit).populate(PUBLIC_POPULATE).lean(),
    Blog.countDocuments(filter),
  ]);
  return { items, meta: paginationMeta(total, page, limit) };
}

export async function getAdmin(id) {
  const doc = await Blog.findById(id).populate([{ path: 'category', select: 'name slug' }, { path: 'author', select: 'name email' }]).lean();
  if (!doc) throw ApiError.notFound('Blog not found');
  return doc;
}

/* ---------- public operations ---------- */

export async function listPublished(query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = publicFilter();
  if (query.category) {
    const cat = await Category.findOne({ slug: query.category }).select('_id').lean();
    if (!cat) return { items: [], meta: paginationMeta(0, page, limit) };
    filter.category = cat._id;
  }
  if (query.tag) filter.tags = query.tag;
  if (query.featured !== undefined) filter.isFeatured = query.featured;
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), 'i');
    filter.$or = [{ title: rx }, { shortDescription: rx }, { tags: rx }, { plainText: rx }];
  }
  const sort = parseSort(query.sort, ['publishedAt', 'title', 'readingTime'], { publishedAt: -1 });
  const [items, total] = await Promise.all([
    Blog.find(filter).select('-content').sort(sort).skip(skip).limit(limit).populate(PUBLIC_POPULATE).lean(),
    Blog.countDocuments(filter),
  ]);
  return { items, meta: paginationMeta(total, page, limit) };
}

export async function getPublishedBySlug(slug) {
  const doc = await Blog.findOne({ ...publicFilter(), slug: slug.toLowerCase() }).populate(PUBLIC_POPULATE).lean();
  if (!doc) throw ApiError.notFound('Blog not found');
  return doc;
}

export async function featured(limit = 5) {
  return Blog.find({ ...publicFilter(), isFeatured: true }).select('-content').sort({ publishedAt: -1 }).limit(limit).populate(PUBLIC_POPULATE).lean();
}

export async function related(slug, limit = 4) {
  const base = await Blog.findOne({ ...publicFilter(), slug: slug.toLowerCase() }).select('category tags').lean();
  if (!base) throw ApiError.notFound('Blog not found');
  const candidates = await Blog.find({
    ...publicFilter(),
    _id: { $ne: base._id },
    $or: [{ category: base.category }, ...(base.tags.length ? [{ tags: { $in: base.tags } }] : [])],
  })
    .select('-content').sort({ publishedAt: -1 }).limit(30).populate(PUBLIC_POPULATE).lean();
  const score = (b) => b.tags.filter((t) => base.tags.includes(t)).length * 2 + (String(b.category?._id) === String(base.category) ? 1 : 0);
  return candidates.sort((a, b) => score(b) - score(a)).slice(0, limit);
}

/* ---------- scheduler ---------- */

/**
 * Publishes every due scheduled post. Each post is flipped by ONE atomic findOneAndUpdate whose filter requires
 * status:"scheduled", so concurrent runs (several instances, overlapping ticks) can never publish the same post twice.
 * publishedAt becomes the scheduled time.
 */
export async function publishDueScheduled(now = new Date()) {
  let published = 0;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    let doc;
    try {
      // eslint-disable-next-line no-await-in-loop
      doc = await Blog.findOneAndUpdate(
        { status: 'scheduled', scheduledAt: { $lte: now } },
        [{ $set: { status: 'published', publishedAt: '$scheduledAt', scheduledAt: null, updatedAt: '$$NOW' } }],
        { new: true, sort: { scheduledAt: 1 } },
      ).select('_id title');
    } catch (err) {
      logger.error({ err }, 'Scheduled publication failed; will retry on next tick');
      break;
    }
    if (!doc) break;
    published += 1;
    // eslint-disable-next-line no-await-in-loop
    await recordAudit({ actorType: 'system', action: 'blog.published_by_scheduler', resourceType: 'blog', resourceId: doc._id, metadata: { title: doc.title } });
  }
  return published;
}
