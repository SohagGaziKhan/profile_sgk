import { asyncHandler } from '../utils/asyncHandler.util.js';
import { sendSuccess } from '../helpers/response.helper.js';
import * as contact from '../services/contact.service.js';

export const submit = asyncHandler(async (req, res) => {
  await contact.submit(req.body, { ip: req.ip, userAgent: req.headers['user-agent'] });
  sendSuccess(res, { status: 202, data: null, message: 'Thank you. Your message has been received.' });
});
export const publicInfo = asyncHandler(async (_req, res) => sendSuccess(res, { data: await contact.getPublicInfo(), message: 'Contact information retrieved' }));
export const adminInfo = asyncHandler(async (_req, res) => sendSuccess(res, { data: await contact.getAdminInfo(), message: 'Contact information retrieved' }));
export const updateInfo = asyncHandler(async (req, res) => sendSuccess(res, { data: await contact.updateInfo(req.body, req.admin.id), message: 'Contact information updated successfully' }));
export const list = asyncHandler(async (req, res) => {
  const { items, meta } = await contact.list(req.query);
  sendSuccess(res, { data: items, meta, message: 'Messages retrieved' });
});
export const get = asyncHandler(async (req, res) => sendSuccess(res, { data: await contact.get(req.params.id), message: 'Message retrieved' }));
export const setStatus = asyncHandler(async (req, res) => {
  const m = await contact.setStatus(req.params.id, req.body.status);
  res.locals.auditMeta = { status: m.status };
  sendSuccess(res, { data: m, message: 'Message status updated' });
});
export const remove = asyncHandler(async (req, res) => {
  await contact.remove(req.params.id);
  sendSuccess(res, { data: null, message: 'Message deleted successfully' });
});
