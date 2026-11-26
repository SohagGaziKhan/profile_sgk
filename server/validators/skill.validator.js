import { z } from 'zod';
import { plain, plainRequired, objectId, displayOrder, makeSchemas, paginationQuery, boolQuery } from './common.validator.js';
import { EXPERIENCE_LEVELS } from '../model/skill.model.js';

export const skillShape = {
  name: plainRequired(80),
  category: plain(80, 1),
  description: plain(1000),
  proficiency: z.number().min(0).max(100).nullable(),
  experienceLevel: z.enum(EXPERIENCE_LEVELS).nullable(),
  technologies: z.array(objectId).max(50),
  displayOrder,
  isVisible: z.boolean(),
};

const { create, update } = makeSchemas(skillShape);
export const createSkillSchema = create.refine((d) => d.name, { path: ['name'], message: 'name is required' });
export const updateSkillSchema = update;
export const skillQuerySchema = z.object({ ...paginationQuery, category: z.string().trim().max(80).optional(), visible: boolQuery.optional() });
