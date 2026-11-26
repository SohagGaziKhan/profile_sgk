import { z } from 'zod';
import { stripHtml, sanitizeRichHtml, isSafeHttpUrl, isSafeRelativePath } from '../utils/sanitize.util.js';
import { SLUG_REGEX } from '../utils/slug.util.js';

const NO_CONTROL_CHARS = /^[^\u0000-\u0008\u000b\u000c\u000e-\u001f]*$/;

export const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');

/** Single-line/short plain text. Tags are stripped; result is safe in any HTML context. */
export const plain = (max, min = 0) =>
  z.string().trim().min(min).max(max).regex(NO_CONTROL_CHARS, 'Contains invalid characters').transform(stripHtml);
export const plainRequired = (max) => plain(max, 1);

export const richHtml = (max) => z.string().max(max).transform(sanitizeRichHtml);

export const httpUrl = z
  .string().trim().max(2048)
  .refine(isSafeHttpUrl, 'Must be a valid http(s) URL without credentials');
export const optionalHttpUrl = z.union([z.literal(''), httpUrl]);

/** http(s) URL or same-site relative path (e.g. "/uploads/x.png"). Blocks javascript:, data:, protocol-relative. */
export const mediaUrl = z
  .string().trim().max(2048)
  .refine((v) => isSafeHttpUrl(v) || isSafeRelativePath(v), 'Must be an http(s) URL or a relative path');
export const optionalMediaUrl = z.union([z.literal(''), mediaUrl]);

export const slug = z.string().trim().toLowerCase().min(1).max(100).regex(SLUG_REGEX, 'Use lowercase letters, numbers and hyphens');
export const displayOrder = z.number().int().min(-100000).max(100000);
export const stringList = (itemMax = 500, maxItems = 50) => z.array(plainRequired(itemMax)).max(maxItems);

export const password = z
  .string()
  .min(12, 'Password must be at least 12 characters')
  .max(72, 'Password must be at most 72 characters') // bcrypt only uses the first 72 bytes
  .regex(/[a-z]/, 'Password must contain a lowercase letter')
  .regex(/[A-Z]/, 'Password must contain an uppercase letter')
  .regex(/\d/, 'Password must contain a digit');

export const boolQuery = z.enum(['true', 'false']).transform((v) => v === 'true');

export const paginationQuery = {
  page: z.coerce.number().int().min(1).max(100000).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  q: z.string().trim().max(100).optional(),
  sort: z.string().trim().max(60).regex(/^-?[a-zA-Z]+(,-?[a-zA-Z]+)*$/).optional(),
};

export const idParams = z.object({ id: objectId });
export const idOrSlugParams = z.object({ idOrSlug: z.string().trim().min(1).max(120).regex(/^[a-zA-Z0-9_-]+$/) });

/** Builds { create, update } from one shape. update is partial and must contain at least one key. */
export function makeSchemas(shape, refine) {
  // create: every key optional at the object level; callers add .refine() for the truly required ones
  const create = z.object(shape).partial().strict().superRefine((d, ctx) => refine?.(d, ctx));
  const update = z
    .object(shape)
    .partial()
    .strict()
    .superRefine((d, ctx) => {
      if (Object.keys(d).length === 0) ctx.addIssue({ code: 'custom', message: 'At least one field is required' });
      refine?.(d, ctx);
    });
  return { create, update };
}

export const issue = (ctx, path, message) => ctx.addIssue({ code: 'custom', path: [path], message });
