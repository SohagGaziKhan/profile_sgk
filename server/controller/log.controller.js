import { asyncHandler } from '../utils/asyncHandler.util.js';
import { sendSuccess } from '../helpers/response.helper.js';
import { listAudit } from '../services/audit.service.js';

// Read-only: there is intentionally no endpoint (or model method) that modifies or deletes audit records.
export const listAuditLogs = asyncHandler(async (req, res) => {
  const { items, meta } = await listAudit(req.query);
  sendSuccess(res, { data: items, meta, message: 'Audit logs retrieved' });
});
