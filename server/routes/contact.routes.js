import { Router } from 'express';
import * as c from '../controller/contact.controller.js';
import { adminOnly } from '../middleware/auth.middleware.js';
import { noStore } from '../middleware/security.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { audit } from '../middleware/audit.middleware.js';
import { contactLimiter } from '../middleware/rateLimit.middleware.js';
import { idParams } from '../validators/common.validator.js';
import { contactSubmitSchema, messageStatusSchema, messageQuerySchema } from '../validators/contact.validator.js';
import { SETTING_SCHEMAS } from '../validators/setting.validator.js';

const infoSchema = SETTING_SCHEMAS.contactInfo.refine((d) => Object.keys(d).length > 0, { message: 'At least one field is required' });
const router = Router();

// Public
router.post('/', contactLimiter, validate({ body: contactSubmitSchema }), c.submit);
router.get('/info', c.publicInfo);

// Admin: private messages are never reachable from the public routes above
router.get('/info/admin', ...adminOnly, noStore, c.adminInfo);
router.put('/info', ...adminOnly, audit('contact.info_updated', 'contact'), validate({ body: infoSchema }), c.updateInfo);
router.get('/messages', ...adminOnly, noStore, validate({ query: messageQuerySchema }), c.list);
router.get('/messages/:id', ...adminOnly, noStore, validate({ params: idParams }), c.get);
router.patch('/messages/:id/status', ...adminOnly, audit('contact.message_status_changed', 'contact_message'), validate({ params: idParams, body: messageStatusSchema }), c.setStatus);
router.delete('/messages/:id', ...adminOnly, audit('contact.message_deleted', 'contact_message'), validate({ params: idParams }), c.remove);
export default router;
