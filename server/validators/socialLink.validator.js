import { z } from 'zod';
import { plain, httpUrl, displayOrder, makeSchemas, paginationQuery, boolQuery } from './common.validator.js';
import { SOCIAL_LINK_PLATFORMS } from '../model/socialLink.model.js';

const shape = {
  platform: z.enum(SOCIAL_LINK_PLATFORMS),
  label: plain(60),
  url: httpUrl,
  username: plain(80),
  icon: plain(40),
  displayOrder,
  isVisible: z.boolean(),
};
const { create, update } = makeSchemas(shape);
export const createSocialLinkSchema = create
  .refine((d) => d.platform, { path: ['platform'], message: 'platform is required' })
  .refine((d) => d.url, { path: ['url'], message: 'url is required' });
export const updateSocialLinkSchema = update;
export const socialLinkQuerySchema = z.object({ ...paginationQuery, visible: boolQuery.optional() });
