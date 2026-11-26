import { Router } from 'express';
import * as c from '../controller/layout.controller.js';
import { adminOnly } from '../middleware/auth.middleware.js';
import { noStore } from '../middleware/security.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { audit } from '../middleware/audit.middleware.js';
import { layoutUpdateSchema } from '../validators/layout.validator.js';

const router = Router();
router.get('/', c.getPublic);
router.get('/admin', ...adminOnly, noStore, c.getAdmin);
router.put('/', ...adminOnly, audit('layout.updated', 'layout'), validate({ body: layoutUpdateSchema }), c.update);
router.patch('/', ...adminOnly, audit('layout.updated', 'layout'), validate({ body: layoutUpdateSchema }), c.update);
router.post('/reset', ...adminOnly, audit('layout.reset', 'layout'), c.reset);
export default router;
