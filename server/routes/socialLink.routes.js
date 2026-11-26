import controller from '../controller/socialLink.controller.js';
import { createCrudRouter } from './crud.routes.js';
import { createSocialLinkSchema, updateSocialLinkSchema, socialLinkQuerySchema } from '../validators/socialLink.validator.js';

export default createCrudRouter({
  controller,
  resource: 'social_link',
  schemas: { create: createSocialLinkSchema, update: updateSocialLinkSchema, query: socialLinkQuerySchema },
});
