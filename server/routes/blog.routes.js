import { Router } from 'express';
import * as c from '../controller/blog.controller.js';
import categoryController from '../controller/category.controller.js';
import { createCrudRouter } from './crud.routes.js';
import { adminOnly } from '../middleware/auth.middleware.js';
import { noStore } from '../middleware/security.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { audit } from '../middleware/audit.middleware.js';
import { idParams, idOrSlugParams } from '../validators/common.validator.js';
import {
  createBlogSchema, updateBlogSchema, blogQuerySchema, scheduleSchema,
  createCategorySchema, updateCategorySchema, categoryQuerySchema,
} from '../validators/blog.validator.js';

const router = Router();

// Categories: /blogs/categories (registered before /:idOrSlug)
router.use('/categories', createCrudRouter({
  controller: categoryController,
  resource: 'category',
  schemas: { create: createCategorySchema, update: updateCategorySchema, query: categoryQuerySchema },
}));

// Public
router.get('/', validate({ query: blogQuerySchema }), c.listPublic);
router.get('/featured', c.featuredPublic);

// Admin reads (static segments before the slug route)
router.get('/admin/list', ...adminOnly, noStore, validate({ query: blogQuerySchema }), c.listAdmin);
router.get('/admin/:id', ...adminOnly, noStore, validate({ params: idParams }), c.getAdmin);
router.get('/admin/:id/preview', ...adminOnly, noStore, validate({ params: idParams }), c.preview);

router.get('/:idOrSlug/related', validate({ params: idOrSlugParams }), c.relatedPublic);
router.get('/:idOrSlug', validate({ params: idOrSlugParams }), c.getPublic);

// Admin writes
router.post('/', ...adminOnly, audit('blog.created', 'blog'), validate({ body: createBlogSchema }), c.create);
router.put('/:id', ...adminOnly, audit('blog.updated', 'blog'), validate({ params: idParams, body: updateBlogSchema }), c.update);
router.patch('/:id', ...adminOnly, audit('blog.updated', 'blog'), validate({ params: idParams, body: updateBlogSchema }), c.update);
router.delete('/:id', ...adminOnly, audit('blog.deleted', 'blog'), validate({ params: idParams }), c.remove);
router.post('/:id/publish', ...adminOnly, audit('blog.published', 'blog'), validate({ params: idParams }), c.publish);
router.post('/:id/unpublish', ...adminOnly, audit('blog.unpublished', 'blog'), validate({ params: idParams }), c.unpublish);
router.post('/:id/schedule', ...adminOnly, audit('blog.scheduled', 'blog'), validate({ params: idParams, body: scheduleSchema }), c.schedule);

export default router;
