import { z } from 'zod';
import { plain, plainRequired, mediaUrl, optionalMediaUrl, displayOrder } from './common.validator.js';
import { isSafeHttpUrl, isSafeRelativePath } from '../utils/sanitize.util.js';

// Only these components/variants exist. Anything else is rejected.
export const SECTION_VARIANTS = {
  hero: ['default', 'centered', 'split'],
  about: ['default', 'split', 'compact'],
  skills: ['grid', 'list', 'compact'],
  projects: ['grid', 'list', 'carousel'],
  blog: ['grid', 'list', 'cards'],
  experience: ['timeline', 'list'],
  education: ['timeline', 'list'],
  certifications: ['grid', 'list'],
  research: ['list', 'cards'],
  intro: ['default'],
  currentWork: ['grid', 'list'],
  github: ['default'],
  services: ['grid', 'list'],
  social: ['default'],
  contact: ['default', 'split'],
};
export const SECTION_KEYS = Object.keys(SECTION_VARIANTS);
export const BLOCK_TYPES = ['text', 'image', 'cta', 'stats', 'quote'];

const href = z.string().trim().max(2048).refine((v) => isSafeRelativePath(v) || isSafeHttpUrl(v) || /^#[a-zA-Z0-9_-]+$/.test(v) || /^mailto:[^\s@]+@[^\s@]+$/.test(v), 'Invalid link target');

const section = z
  .object({
    key: z.enum(SECTION_KEYS),
    title: plainRequired(120),
    description: plain(500),
    order: displayOrder,
    visible: z.boolean(),
    layout: z.string(),
    itemLimit: z.number().int().min(1).max(50).optional(),
  })
  .strict()
  .superRefine((s, ctx) => {
    if (!SECTION_VARIANTS[s.key]?.includes(s.layout)) {
      ctx.addIssue({ code: 'custom', path: ['layout'], message: `Layout must be one of: ${SECTION_VARIANTS[s.key]?.join(', ')}` });
    }
  });

const navItem = z.object({ label: plainRequired(40), href, order: displayOrder, visible: z.boolean(), openInNewTab: z.boolean().default(false) }).strict();

const block = z
  .object({
    id: z.string().regex(/^[a-zA-Z0-9_-]{1,40}$/),
    type: z.enum(BLOCK_TYPES),
    title: plain(160).optional(),
    body: plain(2000).optional(),
    image: optionalMediaUrl.optional(),
    ctaLabel: plain(60).optional(),
    ctaHref: href.optional(),
    order: displayOrder,
    visible: z.boolean(),
  })
  .strict();

const layoutShape = z
  .object({
    sections: z.array(section).min(1).max(SECTION_KEYS.length),
    navigation: z.array(navItem).max(20),
    footer: z
      .object({
        text: plain(300),
        showSocialLinks: z.boolean(),
        links: z.array(z.object({ label: plainRequired(40), href }).strict()).max(20),
      })
      .strict(),
    homepageBlocks: z.array(block).max(30),
  })
  .strict();

export const layoutSchema = layoutShape.superRefine((d, ctx) => {
    const keys = d.sections.map((s) => s.key);
    if (new Set(keys).size !== keys.length) ctx.addIssue({ code: 'custom', path: ['sections'], message: 'Each section may appear only once' });
    const ids = d.homepageBlocks.map((b) => b.id);
    if (new Set(ids).size !== ids.length) ctx.addIssue({ code: 'custom', path: ['homepageBlocks'], message: 'Block ids must be unique' });
  });

export const layoutUpdateSchema = z
  .object({
    sections: layoutShape.shape.sections.optional(),
    navigation: layoutShape.shape.navigation.optional(),
    footer: layoutShape.shape.footer.optional(),
    homepageBlocks: layoutShape.shape.homepageBlocks.optional(),
  })
  .strict()
  .refine((d) => Object.keys(d).length > 0, { message: 'At least one field is required' });

export { mediaUrl };
