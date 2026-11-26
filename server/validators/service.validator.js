import { z } from 'zod';
import { plain, plainRequired, slug, displayOrder, stringList, makeSchemas, paginationQuery, boolQuery } from './common.validator.js';

export const serviceShape = {
  title: plainRequired(160),
  slug,
  category: plain(80, 1),
  shortDescription: plainRequired(500),
  fullDescription: plain(50000),
  icon: plain(80),
  deliverables: stringList(500, 30),
  isVisible: z.boolean(),
  displayOrder,
};

const { create, update } = makeSchemas(serviceShape);
export const createServiceSchema = create
  .refine((d) => d.title, { path: ['title'], message: 'title is required' })
  .refine((d) => d.shortDescription, { path: ['shortDescription'], message: 'shortDescription is required' });
export const updateServiceSchema = update;
export const serviceQuerySchema = z.object({ ...paginationQuery, category: z.string().trim().max(80).optional(), visible: boolQuery.optional() });
