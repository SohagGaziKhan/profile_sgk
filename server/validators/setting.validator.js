import { z } from 'zod';
import { plain, optionalHttpUrl, optionalMediaUrl } from './common.validator.js';

// Only these keys can be stored. Each has a strict schema.
export const SETTING_SCHEMAS = {
  site: z
    .object({
      siteName: plain(100, 1),
      tagline: plain(200),
      logo: optionalMediaUrl,
      maintenanceMode: z.boolean(),
      defaultLanguage: z.string().regex(/^[a-z]{2}(-[A-Z]{2})?$/),
      hero3d: z
        .object({
          enabled: z.boolean(),
          intensity: z.enum(['low', 'medium', 'high']),
          cameraMovement: z.enum(['off', 'subtle', 'normal']),
          particles: z.boolean(),
          respectReducedMotion: z.boolean(),
        })
        .partial()
        .strict(),
    })
    .partial()
    .strict(),
  contactInfo: z
    .object({
      email: z.union([z.literal(''), z.string().trim().toLowerCase().email().max(254)]),
      phone: z.union([z.literal(''), z.string().trim().regex(/^\+?[0-9 ()\-.]{5,30}$/)]),
      address: plain(300),
      mapUrl: optionalHttpUrl,
      availability: plain(200),
      showEmail: z.boolean(),
      showPhone: z.boolean(),
    })
    .partial()
    .strict(),
  contactForm: z
    .object({
      enabled: z.boolean(),
      notifyEmail: z.union([z.literal(''), z.string().trim().toLowerCase().email().max(254)]),
      maxLinksPerMessage: z.number().int().min(0).max(10),
    })
    .partial()
    .strict(),
};

export const SETTING_DEFAULTS = {
  site: { siteName: 'My Portfolio', tagline: '', logo: '', maintenanceMode: false, defaultLanguage: 'en', hero3d: { enabled: true, intensity: 'medium', cameraMovement: 'subtle', particles: true, respectReducedMotion: true } },
  contactInfo: { email: '', phone: '', address: '', mapUrl: '', availability: '', showEmail: true, showPhone: false },
  contactForm: { enabled: true, notifyEmail: '', maxLinksPerMessage: 2 },
};

export const PUBLIC_SETTING_KEYS = ['site'];
export const settingKeyParams = z.object({ key: z.enum(Object.keys(SETTING_SCHEMAS)) });
export const settingBodySchema = (key) =>
  SETTING_SCHEMAS[key].refine((d) => Object.keys(d).length > 0, { message: 'At least one field is required' });
