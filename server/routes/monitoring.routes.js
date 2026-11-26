import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.util.js';
import { sendSuccess, sendError } from '../helpers/response.helper.js';
import { adminOnly } from '../middleware/auth.middleware.js';
import { noStore } from '../middleware/security.middleware.js';
import * as monitoring from '../services/monitoring.service.js';

const router = Router();
router.use(noStore);

// Public: minimal, non-sensitive
router.get('/health', (_req, res) => sendSuccess(res, { data: monitoring.liveness(), message: 'Service is running' }));
router.get('/ready', asyncHandler(async (_req, res) => {
  const r = await monitoring.readiness();
  if (!r.ready) return sendError(res, { status: 503, message: 'Service not ready' });
  return sendSuccess(res, { data: r, message: 'Service is ready' });
}));

// Protected: internal diagnostics and metrics
router.get('/diagnostics', ...adminOnly, asyncHandler(async (_req, res) => sendSuccess(res, { data: await monitoring.diagnostics(), message: 'Diagnostics retrieved' })));
router.get('/metrics', ...adminOnly, (_req, res) => res.type('text/plain; version=0.0.4').send(monitoring.metricsText()));

export default router;
