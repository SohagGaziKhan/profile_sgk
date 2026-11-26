import { z } from 'zod';
import {
  plain, plainRequired, slug, objectId, optionalMediaUrl, mediaUrl, makeSchemas, paginationQuery, boolQuery, issue,
} from './common.validator.js';
import { BLOG_STATUS, CONTENT_FORMATS } from '../model/blog.model.js';

const text = (max) => plain(max);

// Structured (JSON) content: a closed set of block types, every string sanitized.
export const blockSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('paragraph'), text: text(10000) }).strict(),
  z.object({ type: z.literal('heading'), level: z.number().int().min(1).max(6), text: text(300) }).strict(),
  z.object({ type: z.literal('image'), url: mediaUrl, alt: text(250), caption: text(500).optional() }).strict(),
  z.object({ type: z.literal('code'), language: z.string().trim().max(30).regex(/^[a-zA-Z0-9+#-]*$/).optional(), code: z.string().max(20000) }).strict(),
  z.object({ type: z.literal('list'), ordered: z.boolean().default(false), items: z.array(text(1000)).min(1).max(100) }).strict(),
  z.object({ type: z.literal('quote'), text: text(2000), cite: text(200).optional() }).strict(),
  z.object({ type: z.literal('link'), label: text(200), url: z.string().trim().max(2048).url().refine((u) => /^https?:\/\//i.test(u), 'Must be http(s)') }).strict(),
  z.object({ type: z.literal('divider') }).strict(),
]);
export const blocksSchema = z.array(blockSchema).min(1).max(500);

const tag = z.string().trim().toLowerCase().min(1).max(40).regex(/^[a-z0-9][a-z0-9 \-+#.]*$/, 'Invalid tag').transform((t) => t.replace(/\s+/g, '-'));

const shape = {
  title: plainRequired(200),
  slug,
  shortDescription: plainRequired(500),
  contentFormat: z.enum(CONTENT_FORMATS),
  // Parsed by format in blog.service (HTML is sanitized there; blocks are validated with blocksSchema)
  content: z.union([z.string().min(1).max(500000), z.array(z.any()).max(500)]),
  subtitle: plain(300),
  featuredImage: optionalMediaUrl,
  images: z.array(z.object({ url: mediaUrl, alt: plain(250), caption: plain(500).optional() }).strict()).max(30),
  category: objectId,
  tags: z.array(tag).max(15).transform((a) => [...new Set(a)]),
  seoTitle: plain(70),
  seoDescription: plain(200),
  ogImage: optionalMediaUrl,
  status: z.enum(BLOG_STATUS),
  isFeatured: z.boolean(),
  scheduledAt: z.coerce.date().nullable(),
};

function refineBlog(d, ctx) {
  if (d.contentFormat === 'blocks' && d.content !== undefined && !Array.isArray(d.content)) issue(ctx, 'content', 'Blocks content must be an array');
  if (d.contentFormat === 'html' && d.content !== undefined && typeof d.content !== 'string') issue(ctx, 'content', 'HTML content must be a string');
  if (d.status === 'scheduled') {
    if (!d.scheduledAt) issue(ctx, 'scheduledAt', 'scheduledAt is required when status is "scheduled"');
    else if (d.scheduledAt.getTime() <= Date.now()) issue(ctx, 'scheduledAt', 'scheduledAt must be in the future');
  }
}

const { create, update } = makeSchemas(shape, refineBlog);
export const createBlogSchema = create
  .refine((d) => d.title, { path: ['title'], message: 'title is required' })
  .refine((d) => d.shortDescription, { path: ['shortDescription'], message: 'shortDescription is required' })
  .refine((d) => d.content !== undefined, { path: ['content'], message: 'content is required' })
  .refine((d) => d.category, { path: ['category'], message: 'category is required' });
export const updateBlogSchema = update;

export const scheduleSchema = z
  .object({ scheduledAt: z.coerce.date() })
  .strict()
  .refine((d) => d.scheduledAt.getTime() > Date.now(), { path: ['scheduledAt'], message: 'scheduledAt must be in the future' });

export const blogQuerySchema = z.object({
  ...paginationQuery,
  category: z.string().trim().max(100).regex(/^[a-z0-9-]+$/).optional(), // category slug
  tag: z.string().trim().toLowerCase().max(40).optional(),
  featured: boolQuery.optional(),
  status: z.enum(BLOG_STATUS).optional(),
});

const catShape = { name: plainRequired(80), slug, description: plain(500) };
const cat = makeSchemas(catShape);
export const createCategorySchema = cat.create.refine((d) => d.name, { path: ['name'], message: 'name is required' });
export const updateCategorySchema = cat.update;

export const categoryQuerySchema = z.object({ ...paginationQuery });
