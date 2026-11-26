import { asyncHandler } from '../utils/asyncHandler.util.js';
import { ApiError } from '../utils/ApiError.util.js';
import { sendSuccess, sendCreated } from '../helpers/response.helper.js';
import * as media from '../services/media.service.js';
import { uploadFieldsSchema, resumeFieldsSchema } from '../validators/media.validator.js';

const parseFields = (schema, body) => {
  const r = schema.safeParse({ ...(body || {}) });
  if (!r.success) throw ApiError.unprocessable('Validation failed', r.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })));
  return r.data;
};

export const upload = asyncHandler(async (req, res) => {
  const fields = parseFields(uploadFieldsSchema, req.body);
  const doc = await media.storeUpload({ file: req.file, adminId: req.admin.id, ...fields });
  res.locals.auditResourceId = doc.id;
  res.locals.auditMeta = { kind: doc.kind, mimeType: doc.mimeType, size: doc.size };
  sendCreated(res, doc, 'File uploaded successfully');
});

export const uploadResume = asyncHandler(async (req, res) => {
  const fields = parseFields(resumeFieldsSchema, req.body);
  const result = await media.replaceResume({ file: req.file, adminId: req.admin.id, ...fields });
  res.locals.auditResourceId = result.media.id;
  res.locals.auditMeta = { size: result.media.size, profileLinked: result.profileLinked };
  sendCreated(res, result, 'Resume uploaded successfully');
});

export const list = asyncHandler(async (req, res) => {
  const { items, meta } = await media.list(req.query);
  sendSuccess(res, { data: items, meta, message: 'Media retrieved' });
});
export const get = asyncHandler(async (req, res) => sendSuccess(res, { data: await media.get(req.params.id), message: 'Media retrieved' }));
export const update = asyncHandler(async (req, res) => sendSuccess(res, { data: await media.updateMeta(req.params.id, req.body), message: 'Media updated successfully' }));
export const remove = asyncHandler(async (req, res) => {
  await media.remove(req.params.id, { force: req.query.force === true });
  sendSuccess(res, { data: null, message: 'Media deleted successfully' });
});
