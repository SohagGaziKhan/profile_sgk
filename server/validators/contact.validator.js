import { z } from 'zod';
import { plain, plainRequired, paginationQuery } from './common.validator.js';
import { MESSAGE_STATUS } from '../model/contact.model.js';

export const contactSubmitSchema = z
  .object({
    name: plainRequired(120),
    email: z.string().trim().toLowerCase().email().max(254),
    subject: plain(200).optional(),
    message: z.string().trim().min(10).max(5000),
    // Honeypot: real users never see or fill this field.
    website: z.string().max(200).optional(),
  })
  .strict();

export const messageStatusSchema = z.object({ status: z.enum(MESSAGE_STATUS) }).strict();
export const messageQuerySchema = z.object({ ...paginationQuery, status: z.enum(MESSAGE_STATUS).optional() });
