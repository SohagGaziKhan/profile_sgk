import { Router } from 'express';
import { z } from 'zod';
import * as admin from '../controller/admin.controller.js';
import * as logs from '../controller/log.controller.js';
import { adminOnly } from '../middleware/auth.middleware.js';
import { noStore } from '../middleware/security.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { audit } from '../middleware/audit.middleware.js';
import { paginationQuery } from '../validators/common.validator.js';
import { settingKeyParams, settingBodySchema } from '../validators/setting.validator.js';

const router = Router();
router.use(...adminOnly, noStore); // every /admin route requires an authenticated Super Admin

const auditQuery = z.object({
  ...paginationQuery,
  action: z.string().trim().max(80).regex(/^[a-z_.]+$/).optional(),
  resourceType: z.string().trim().max(60).regex(/^[a-z_]+$/).optional(),
  result: z.enum(['success', 'failure']).optional(),
});

router.get('/dashboard', admin.dashboardStats);
router.get('/settings', admin.getSettings);
router.get('/settings/:key', validate({ params: settingKeyParams }), admin.getSettingByKey);
router.put('/settings/:key', audit('settings.updated', 'setting'), validate({ params: settingKeyParams, body: (req) => settingBodySchema(req.params.key) }), admin.updateSetting);
router.get('/audit-logs', validate({ query: auditQuery }), logs.listAuditLogs);

export default router;
