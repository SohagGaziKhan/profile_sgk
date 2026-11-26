import { asyncHandler } from '../utils/asyncHandler.util.js';
import { sendSuccess } from '../helpers/response.helper.js';
import { getSetting } from '../services/setting.service.js';

export const getPublic = asyncHandler(async (_req, res) => {
  const { siteName, tagline, logo, defaultLanguage, hero3d } = await getSetting('site');
  sendSuccess(res, {
    data: { siteName, tagline, logo, defaultLanguage, hero3d },
    message: 'Public site settings retrieved',
  });
});
