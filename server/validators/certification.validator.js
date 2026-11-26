import { z } from 'zod';
import { plain, plainRequired, optionalHttpUrl, optionalMediaUrl, displayOrder, makeSchemas, paginationQuery, boolQuery, issue } from './common.validator.js';

const shape = {
  name: plainRequired(160),
  issuer: plainRequired(160),
  issueDate: z.coerce.date(),
  expiryDate: z.coerce.date().nullable(),
  description: plain(2000),
  credentialId: plain(120),
  verificationUrl: optionalHttpUrl,
  certificateImage: optionalMediaUrl,
  displayOrder,
  isVisible: z.boolean(),
};

function refine(d, ctx) {
  if (d.issueDate && d.expiryDate && d.expiryDate < d.issueDate) issue(ctx, 'expiryDate', 'expiryDate must not be before issueDate');
}

const { create, update } = makeSchemas(shape, refine);
export const createCertificationSchema = create
  .refine((d) => d.name, { path: ['name'], message: 'name is required' })
  .refine((d) => d.issuer, { path: ['issuer'], message: 'issuer is required' })
  .refine((d) => d.issueDate, { path: ['issueDate'], message: 'issueDate is required' });
export const updateCertificationSchema = update;
export const certificationQuerySchema = z.object({ ...paginationQuery, visible: boolQuery.optional() });
