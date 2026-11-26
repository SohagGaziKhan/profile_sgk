import { z } from 'zod';
import { plain, plainRequired, optionalMediaUrl, optionalHttpUrl, httpUrl, makeSchemas } from './common.validator.js';
import { SOCIAL_PLATFORMS, PROFESSIONAL_STATUSES } from '../model/profile.model.js';

const shape = {
  fullName: plainRequired(120),
  headline: plain(200),
  biography: plain(10000),
  introduction: plain(2000),
  profileImage: optionalMediaUrl,
  location: plain(120),
  email: z.union([z.literal(''), z.string().trim().toLowerCase().email().max(254)]),
  phone: z.union([z.literal(''), z.string().trim().regex(/^\+?[0-9 ()\-.]{5,30}$/, 'Invalid phone number')]),
  showEmail: z.boolean(),
  showPhone: z.boolean(),
  socialLinks: z
    .array(z.object({ platform: z.enum(SOCIAL_PLATFORMS), url: httpUrl, label: plain(60).optional() }).strict())
    .max(15),
  resumeUrl: optionalMediaUrl,
  professionalStatus: z.union([z.literal(''), z.enum(PROFESSIONAL_STATUSES)]),
  whatsapp: z.union([z.literal(''), z.string().trim().regex(/^\+?[0-9 ()\-.]{5,30}$/, 'Invalid WhatsApp number')]),
  showWhatsapp: z.boolean(),
  githubUsername: z.union([z.literal(''), z.string().trim().regex(/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/, 'Invalid GitHub username')]),
  identities: z.array(plainRequired(60)).max(6),
  careerInterests: plain(3000),
  technicalBackground: plain(3000),
  developmentPhilosophy: plain(3000),
  currentFocus: plain(2000),
  professionalGoals: plain(2000),
};

const { create, update } = makeSchemas(shape);
export const createProfileSchema = create.refine((d) => d.fullName, { path: ['fullName'], message: 'fullName is required' });
export const updateProfileSchema = update;
export { optionalHttpUrl };
