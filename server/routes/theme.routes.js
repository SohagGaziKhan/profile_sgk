import { Router } from 'express';
import * as c from '../controller/theme.controller.js';
import { adminOnly } from '../middleware/auth.middleware.js';
import { noStore } from '../middleware/security.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { audit } from '../middleware/audit.middleware.js';
import { themeUpdateSchema, themeRestoreSchema } from '../validators/theme.validator.js';

const router = Router();
router.get('/', c.getPublic);
router.get('/admin', ...adminOnly, noStore, c.getAdmin);
router.get('/admin/history', ...adminOnly, noStore, c.getHistory);
router.put('/', ...adminOnly, audit('theme.updated', 'theme'), validate({ body: themeUpdateSchema }), c.update);
router.patch('/', ...adminOnly, audit('theme.updated', 'theme'), validate({ body: themeUpdateSchema }), c.update);
router.post('/restore-default', ...adminOnly, audit('theme.restored_default', 'theme'), c.restoreDefault);
router.post('/restore', ...adminOnly, audit('theme.restored_version', 'theme'), validate({ body: themeRestoreSchema }), c.restoreVersion);
export default router;
