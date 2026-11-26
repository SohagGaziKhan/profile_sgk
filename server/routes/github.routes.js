import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.util.js';
import { sendSuccess } from '../helpers/response.helper.js';
import { getGithubActivity } from '../services/github.service.js';

const router = Router();
router.get('/', asyncHandler(async (_req, res) => sendSuccess(res, { data: await getGithubActivity(), message: 'GitHub activity retrieved' })));
export default router;
