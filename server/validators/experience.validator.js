import { z } from 'zod';
import { plain, plainRequired, optionalMediaUrl, displayOrder, makeSchemas, paginationQuery, boolQuery, stringList, issue } from './common.validator.js';
import { EMPLOYMENT_TYPES } from '../model/experience.model.js';

const shape = {
  jobTitle: plainRequired(120),
  company: plainRequired(120),
  employmentType: z.enum(EMPLOYMENT_TYPES),
  location: plain(120),
  description: plain(5000),
  technologies: stringList(60, 30),
  companyLogo: optionalMediaUrl,
  responsibilities: stringList(500, 30),
  achievements: stringList(500, 30),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().nullable(),
  isCurrent: z.boolean(),
  displayOrder,
  isVisible: z.boolean(),
};

function refine(d, ctx) {
  if (d.isCurrent && d.endDate) issue(ctx, 'endDate', 'A current position cannot have an end date');
  if (d.startDate && d.endDate && d.endDate < d.startDate) issue(ctx, 'endDate', 'endDate must not be before startDate');
}

const { create, update } = makeSchemas(shape, refine);
export const createExperienceSchema = create
  .refine((d) => d.jobTitle, { path: ['jobTitle'], message: 'jobTitle is required' })
  .refine((d) => d.company, { path: ['company'], message: 'company is required' })
  .refine((d) => d.startDate, { path: ['startDate'], message: 'startDate is required' });
export const updateExperienceSchema = update;
export const experienceQuerySchema = z.object({ ...paginationQuery, visible: boolQuery.optional() });
