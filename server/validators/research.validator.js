import { z } from 'zod';
import { plain, plainRequired, richHtml, slug, objectId, displayOrder, optionalHttpUrl, mediaUrl, makeSchemas, paginationQuery } from './common.validator.js';

const shape = {
  title: plainRequired(200),
  slug,
  abstract: plainRequired(3000),
  description: richHtml(50000),
  category: plain(80, 1),
  status: z.enum(['draft', 'published']),
  documents: z.array(z.object({ title: plainRequired(160), url: mediaUrl }).strict()).max(20),
  references: z.array(z.object({ citation: plainRequired(1000), url: optionalHttpUrl.optional() }).strict()).max(100),
  relatedProjects: z.array(objectId).max(30),
  displayOrder,
  publishedAt: z.coerce.date().nullable(),
};

const { create, update } = makeSchemas(shape);
export const createResearchSchema = create
  .refine((d) => d.title, { path: ['title'], message: 'title is required' })
  .refine((d) => d.abstract, { path: ['abstract'], message: 'abstract is required' });
export const updateResearchSchema = update;
export const researchQuerySchema = z.object({
  ...paginationQuery,
  category: z.string().trim().max(80).optional(),
  status: z.enum(['draft', 'published']).optional(),
});
