import { asyncHandler } from '../utils/asyncHandler.util.js';
import { sendSuccess } from '../helpers/response.helper.js';
import * as layout from '../services/layout.service.js';

export const getPublic = asyncHandler(async (_req, res) => sendSuccess(res, { data: await layout.getPublic(), message: 'Layout retrieved' }));
export const getAdmin = asyncHandler(async (_req, res) => sendSuccess(res, { data: await layout.getAdmin(), message: 'Layout retrieved' }));
export const update = asyncHandler(async (req, res) => {
  const data = await layout.update(req.body, req.admin.id);
  res.locals.auditMeta = { version: data.version };
  sendSuccess(res, { data, message: 'Layout updated successfully' });
});
export const reset = asyncHandler(async (req, res) => sendSuccess(res, { data: await layout.resetToDefault(req.admin.id), message: 'Default layout restored' }));
