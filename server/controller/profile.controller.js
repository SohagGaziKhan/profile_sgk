import { asyncHandler } from '../utils/asyncHandler.util.js';
import { sendSuccess, sendCreated } from '../helpers/response.helper.js';
import * as profile from '../services/profile.service.js';

export const getPublic = asyncHandler(async (_req, res) => sendSuccess(res, { data: await profile.getPublic(), message: 'Profile retrieved' }));
export const getAdmin = asyncHandler(async (_req, res) => sendSuccess(res, { data: await profile.getAdmin(), message: 'Profile retrieved' }));
export const create = asyncHandler(async (req, res) => sendCreated(res, await profile.create(req.body), 'Profile created successfully'));
export const update = asyncHandler(async (req, res) => sendSuccess(res, { data: await profile.update(req.body), message: 'Profile updated successfully' }));
export const remove = asyncHandler(async (_req, res) => {
  await profile.remove();
  sendSuccess(res, { data: null, message: 'Profile deleted successfully' });
});
