import { Router } from 'express';
import { adminOnly } from '../middleware/auth.middleware.js';
import { noStore } from '../middleware/security.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { audit } from '../middleware/audit.middleware.js';
import { idParams, idOrSlugParams } from '../validators/common.validator.js';

/**
 * Public:  GET /            GET /:idOrSlug
 * Admin:   GET /admin/list  GET /admin/:id  POST /  PUT|PATCH /:id  DELETE /:id
 * `extend(router)` registers module-specific routes BEFORE the catch-all /:idOrSlug.
 */
export function createCrudRouter({ controller, resource, schemas, extend }) {
  const router = Router();
  const { create, update, query } = schemas;

  router.get('/', validate({ query }), controller.listPublic);
  router.get('/admin/list', ...adminOnly, noStore, validate({ query }), controller.listAdmin);
  router.get('/admin/:id', ...adminOnly, noStore, validate({ params: idParams }), controller.getAdmin);
  extend?.(router);
  router.get('/:idOrSlug', validate({ params: idOrSlugParams }), controller.getPublic);

  router.post('/', ...adminOnly, audit(`${resource}.created`, resource), validate({ body: create }), controller.create);
  router.put('/:id', ...adminOnly, audit(`${resource}.updated`, resource), validate({ params: idParams, body: update }), controller.update);
  router.patch('/:id', ...adminOnly, audit(`${resource}.updated`, resource), validate({ params: idParams, body: update }), controller.update);
  router.delete('/:id', ...adminOnly, audit(`${resource}.deleted`, resource), validate({ params: idParams }), controller.remove);
  return router;
}
