import { Router } from 'express';
import * as c from '../controller/media.controller.js';
import { adminOnly } from '../middleware/auth.middleware.js';
import { noStore } from '../middleware/security.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { audit } from '../middleware/audit.middleware.js';
import { uploadSingle } from '../middleware/upload.middleware.js';
import { uploadLimiter } from '../middleware/rateLimit.middleware.js';
import { idParams } from '../validators/common.validator.js';
import { mediaUpdateSchema, mediaQuerySchema, mediaDeleteQuery } from '../validators/media.validator.js';

// Every media route is administrative; files themselves are served statically from /uploads (or the object store).
const router = Router();
router.use(...adminOnly, noStore);

router.get('/', validate({ query: mediaQuerySchema }), c.list);
router.get('/:id', validate({ params: idParams }), c.get);
router.post('/upload', uploadLimiter, audit('media.uploaded', 'media'), uploadSingle('file'), c.upload);
router.post('/resume', uploadLimiter, audit('resume.replaced', 'media'), uploadSingle('file'), c.uploadResume);
router.patch('/:id', audit('media.updated', 'media'), validate({ params: idParams, body: mediaUpdateSchema }), c.update);
router.delete('/:id', audit('media.deleted', 'media'), validate({ params: idParams, query: mediaDeleteQuery }), c.remove);
export default router;
