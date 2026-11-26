import { z } from 'zod';
import { plain, optionalMediaUrl, optionalHttpUrl } from './common.validator.js';

export const PAGE_KEYS = ['home', 'about', 'projects', 'blog', 'research', 'experience', 'education', 'certifications', 'contact'];
export const STRUCTURED_TYPES = ['Person', 'WebSite', 'Blog', 'ProfilePage', 'CollectionPage'];

const robots = z
  .object({
    index: z.boolean(),
    follow: z.boolean(),
    noarchive: z.boolean(),
    nosnippet: z.boolean(),
    maxImagePreview: z.enum(['none', 'standard', 'large']),
  })
  .partial()
  .strict();

// Structured data is stored as flat, validated key/values and serialized by the server.
// Arbitrary script/JSON-LD injection is therefore impossible.
const structuredData = z
  .object({
    type: z.enum(STRUCTURED_TYPES),
    name: plain(120).optional(),
    description: plain(300).optional(),
    url: optionalHttpUrl.optional(),
    image: optionalMediaUrl.optional(),
    jobTitle: plain(120).optional(),
    sameAs: z.array(z.string().url().max(2048).refine((u) => /^https?:\/\//i.test(u))).max(15).optional(),
  })
  .strict();

const base = {
  metaTitle: plain(70),
  metaDescription: plain(200),
  canonicalUrl: optionalHttpUrl,
  ogTitle: plain(95),
  ogDescription: plain(200),
  ogImage: optionalMediaUrl,
  robots,
  structuredData: structuredData.nullable(),
};

export const pageSeoSchema = z.object(base).partial().strict().refine((d) => Object.keys(d).length > 0, { message: 'At least one field is required' });
export const globalSeoSchema = z
  .object({
    ...base,
    siteName: plain(100),
    titleTemplate: z.string().trim().max(100).regex(/^[^<>{}]*%s[^<>{}]*$/, 'Template must contain %s and no markup'),
    twitterHandle: z.string().trim().regex(/^@?[A-Za-z0-9_]{1,15}$/),
    siteUrl: optionalHttpUrl,
    sitemap: z
      .object({
        enabled: z.boolean(),
        defaultChangeFrequency: z.enum(['daily', 'weekly', 'monthly', 'yearly']),
        defaultPriority: z.number().min(0).max(1),
        staticPages: z.array(z.object({ pageKey: z.enum(PAGE_KEYS), changeFrequency: z.enum(['daily', 'weekly', 'monthly', 'yearly']).optional(), priority: z.number().min(0).max(1).optional() }).strict()).max(20),
      })
      .partial()
      .strict(),
  })
  .partial()
  .strict()
  .refine((d) => Object.keys(d).length > 0, { message: 'At least one field is required' });

export const pageKeyParams = z.object({ pageKey: z.enum(PAGE_KEYS) });
