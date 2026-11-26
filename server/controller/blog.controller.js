import { asyncHandler } from '../utils/asyncHandler.util.js';
import { sendSuccess, sendCreated } from '../helpers/response.helper.js';
import * as blog from '../services/blog.service.js';

export const listPublic = asyncHandler(async (req, res) => {
  const { items, meta } = await blog.listPublished(req.query);
  sendSuccess(res, { data: items, meta, message: 'Blogs retrieved' });
});
export const featuredPublic = asyncHandler(async (_req, res) => sendSuccess(res, { data: await blog.featured(), message: 'Featured blogs retrieved' }));
export const getPublic = asyncHandler(async (req, res) => sendSuccess(res, { data: await blog.getPublishedBySlug(req.params.idOrSlug), message: 'Blog retrieved' }));
export const relatedPublic = asyncHandler(async (req, res) => sendSuccess(res, { data: await blog.related(req.params.idOrSlug), message: 'Related blogs retrieved' }));

export const listAdmin = asyncHandler(async (req, res) => {
  const { items, meta } = await blog.listAdmin(req.query);
  sendSuccess(res, { data: items, meta, message: 'Blogs retrieved' });
});
export const getAdmin = asyncHandler(async (req, res) => sendSuccess(res, { data: await blog.getAdmin(req.params.id), message: 'Blog retrieved' }));
export const preview = asyncHandler(async (req, res) => sendSuccess(res, { data: { ...(await blog.getAdmin(req.params.id)), preview: true }, message: 'Blog preview' }));

export const create = asyncHandler(async (req, res) => {
  const doc = await blog.createBlog(req.body, req.admin.id);
  res.locals.auditResourceId = doc.id;
  res.locals.auditMeta = { status: doc.status };
  sendCreated(res, doc, 'Blog created successfully');
});
export const update = asyncHandler(async (req, res) => {
  const doc = await blog.updateBlog(req.params.id, req.body);
  res.locals.auditMeta = { status: doc.status };
  sendSuccess(res, { data: doc, message: 'Blog updated successfully' });
});
export const remove = asyncHandler(async (req, res) => {
  await blog.deleteBlog(req.params.id);
  sendSuccess(res, { data: null, message: 'Blog deleted successfully' });
});
export const publish = asyncHandler(async (req, res) => sendSuccess(res, { data: await blog.publishBlog(req.params.id), message: 'Blog published' }));
export const unpublish = asyncHandler(async (req, res) => sendSuccess(res, { data: await blog.unpublishBlog(req.params.id), message: 'Blog unpublished' }));
export const schedule = asyncHandler(async (req, res) => {
  const doc = await blog.scheduleBlog(req.params.id, req.body.scheduledAt);
  res.locals.auditMeta = { scheduledAt: doc.scheduledAt };
  sendSuccess(res, { data: doc, message: 'Blog scheduled' });
});
