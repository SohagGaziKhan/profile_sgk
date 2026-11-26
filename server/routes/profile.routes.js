import { Router } from 'express';
import * as c from '../controller/profile.controller.js';
import { adminOnly } from '../middleware/auth.middleware.js';
import { noStore } from '../middleware/security.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { audit } from '../middleware/audit.middleware.js';
import { createProfileSchema, updateProfileSchema } from '../validators/profile.validator.js';

const router = Router();
router.get('/', c.getPublic);
router.get('/admin', ...adminOnly, noStore, c.getAdmin);
router.post('/', ...adminOnly, audit('profile.created', 'profile'), validate({ body: createProfileSchema }), c.create);
router.put('/', ...adminOnly, audit('profile.updated', 'profile'), validate({ body: updateProfileSchema }), c.update);
router.patch('/', ...adminOnly, audit('profile.updated', 'profile'), validate({ body: updateProfileSchema }), c.update);
router.delete('/', ...adminOnly, audit('profile.deleted', 'profile'), c.remove);
export default router;
