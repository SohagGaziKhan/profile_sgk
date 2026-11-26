import { z } from 'zod';
import { plain, plainRequired, optionalMediaUrl, displayOrder, makeSchemas, paginationQuery, boolQuery, issue } from './common.validator.js';
import { ACADEMIC_STATUS } from '../model/education.model.js';

const year = z.number().int().min(1950).max(2100);
const shape = {
  institution: plainRequired(160),
  degree: plainRequired(160),
  subject: plain(160),
  location: plain(120),
  institutionLogo: optionalMediaUrl,
  description: plain(3000),
  startYear: year,
  endYear: year.nullable(),
  academicStatus: z.enum(ACADEMIC_STATUS),
  displayOrder,
  isVisible: z.boolean(),
};

function refine(d, ctx) {
  if (d.startYear && d.endYear && d.endYear < d.startYear) issue(ctx, 'endYear', 'endYear must not be before startYear');
}

const { create, update } = makeSchemas(shape, refine);
export const createEducationSchema = create
  .refine((d) => d.institution, { path: ['institution'], message: 'institution is required' })
  .refine((d) => d.degree, { path: ['degree'], message: 'degree is required' })
  .refine((d) => d.startYear, { path: ['startYear'], message: 'startYear is required' });
export const updateEducationSchema = update;
export const educationQuerySchema = z.object({ ...paginationQuery, visible: boolQuery.optional() });
