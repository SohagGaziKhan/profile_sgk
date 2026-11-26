import { z } from 'zod';
import { plain, paginationQuery, boolQuery } from './common.validator.js';
import { MEDIA_KINDS } from '../model/media.model.js';

export const uploadFieldsSchema = z
  .object({ kind: z.enum(['image', 'document']).default('image'), altText: plain(250).optional(), title: plain(160).optional() })
  .strict();
export const resumeFieldsSchema = z.object({ title: plain(160).optional() }).strict();
export const mediaUpdateSchema = z
  .object({ altText: plain(250), title: plain(160) })
  .partial()
  .strict()
  .refine((d) => Object.keys(d).length > 0, { message: 'At least one field is required' });
export const mediaQuerySchema = z.object({ ...paginationQuery, kind: z.enum(MEDIA_KINDS).optional() });
export const mediaDeleteQuery = z.object({ force: boolQuery.optional() });
