import { z } from 'zod';
import { plain, plainRequired, optionalHttpUrl, optionalMediaUrl, displayOrder, stringList, makeSchemas, paginationQuery, boolQuery } from './common.validator.js';
import { WORK_STATUSES } from '../model/currentWork.model.js';

const shape = {
  name: plainRequired(160),
  description: plain(2000),
  status: z.enum(WORK_STATUSES),
  progress: z.number().int().min(0).max(100).nullable(),
  technologies: stringList(60, 20),
  startDate: z.coerce.date().nullable(),
  projectUrl: optionalHttpUrl,
  thumbnail: optionalMediaUrl,
  displayOrder,
  isVisible: z.boolean(),
};
const { create, update } = makeSchemas(shape);
export const createCurrentWorkSchema = create.refine((d) => d.name, { path: ['name'], message: 'name is required' });
export const updateCurrentWorkSchema = update;
export const currentWorkQuerySchema = z.object({ ...paginationQuery, visible: boolQuery.optional(), status: z.enum(WORK_STATUSES).optional() });
