import { asyncHandler } from '../utils/asyncHandler.util.js';
import { sendSuccess } from '../helpers/response.helper.js';
import * as theme from '../services/theme.service.js';

export const getPublic = asyncHandler(async (_req, res) => sendSuccess(res, { data: await theme.getPublic(), message: 'Theme retrieved' }));
export const getAdmin = asyncHandler(async (_req, res) => sendSuccess(res, { data: await theme.getAdmin(), message: 'Theme retrieved' }));
export const getHistory = asyncHandler(async (_req, res) => sendSuccess(res, { data: await theme.getHistory(), message: 'Theme history retrieved' }));
export const update = asyncHandler(async (req, res) => {
  const data = await theme.update(req.body, req.admin.id);
  res.locals.auditMeta = { version: data.version };
  sendSuccess(res, { data, message: 'Theme updated successfully' });
});
export const restoreDefault = asyncHandler(async (req, res) => {
  const data = await theme.restoreDefault(req.admin.id);
  res.locals.auditMeta = { version: data.version };
  sendSuccess(res, { data, message: 'Default theme restored' });
});
export const restoreVersion = asyncHandler(async (req, res) => {
  const data = await theme.restoreVersion(req.body.version, req.admin.id);
  res.locals.auditMeta = { version: data.version };
  sendSuccess(res, { data, message: 'Theme version restored' });
});
