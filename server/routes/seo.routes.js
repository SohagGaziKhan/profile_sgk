import { Router } from 'express';
import * as c from '../controller/seo.controller.js';
import { adminOnly } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { audit } from '../middleware/audit.middleware.js';
import { globalSeoSchema, pageSeoSchema, pageKeyParams } from '../validators/seo.validator.js';

const router = Router();
router.get('/', c.getAll);
router.get('/sitemap', c.sitemap);
router.get('/sitemap.xml', c.sitemapXml);
router.get('/pages/:pageKey', validate({ params: pageKeyParams }), c.getPage);
router.put('/global', ...adminOnly, audit('seo.global_updated', 'seo'), validate({ body: globalSeoSchema }), c.setGlobal);
router.put('/pages/:pageKey', ...adminOnly, audit('seo.page_updated', 'seo'), validate({ params: pageKeyParams, body: pageSeoSchema }), c.setPage);
router.delete('/pages/:pageKey', ...adminOnly, audit('seo.page_deleted', 'seo'), validate({ params: pageKeyParams }), c.deletePage);
export default router;
