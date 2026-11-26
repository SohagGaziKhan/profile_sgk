import { z } from 'zod';
import { plain, plainRequired, optionalHttpUrl, displayOrder, makeSchemas, paginationQuery, boolQuery } from './common.validator.js';

export const technologyShape = {
  name: plainRequired(80),
  icon: z.string().trim().max(500).regex(/^[a-zA-Z0-9:_\-./]*$|^https?:\/\/\S+$/, 'Invalid icon reference'),
  category: plain(80, 1),
  description: plain(1000),
  documentationUrl: optionalHttpUrl,
  displayOrder,
  isVisible: z.boolean(),
};

const { create, update } = makeSchemas(technologyShape);
export const createTechnologySchema = create.refine((d) => d.name, { path: ['name'], message: 'name is required' });
export const updateTechnologySchema = update;
export const technologyQuerySchema = z.object({ ...paginationQuery, category: z.string().trim().max(80).optional(), visible: boolQuery.optional() });
