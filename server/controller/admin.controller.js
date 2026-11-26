import { asyncHandler } from '../utils/asyncHandler.util.js';
import { sendSuccess } from '../helpers/response.helper.js';
import * as dashboard from '../services/dashboard.service.js';
import { getAllSettings, getSetting, setSetting } from '../services/setting.service.js';

export const dashboardStats = asyncHandler(async (_req, res) => sendSuccess(res, { data: await dashboard.getStats(), message: 'Dashboard statistics retrieved' }));
export const getSettings = asyncHandler(async (_req, res) => sendSuccess(res, { data: await getAllSettings(), message: 'Settings retrieved' }));
export const getSettingByKey = asyncHandler(async (req, res) => sendSuccess(res, { data: await getSetting(req.params.key), message: 'Setting retrieved' }));
export const updateSetting = asyncHandler(async (req, res) => {
  const value = await setSetting(req.params.key, req.body, req.admin.id);
  sendSuccess(res, { data: value, message: 'Setting updated successfully' });
});
