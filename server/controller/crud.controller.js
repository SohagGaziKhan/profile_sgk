import { asyncHandler } from '../utils/asyncHandler.util.js';
import { sendSuccess, sendCreated } from '../helpers/response.helper.js';

/** Thin HTTP layer over a crud-style service. All business rules live in the service. */
export function createCrudController(service, { label }) {
  return {
    listPublic: asyncHandler(async (req, res) => {
      const { items, meta } = await service.list(req.query, { admin: false });
      sendSuccess(res, { data: items, meta, message: `${label} list retrieved` });
    }),
    getPublic: asyncHandler(async (req, res) => {
      sendSuccess(res, { data: await service.get(req.params.idOrSlug, { admin: false }), message: `${label} retrieved` });
    }),
    listAdmin: asyncHandler(async (req, res) => {
      const { items, meta } = await service.list(req.query, { admin: true });
      sendSuccess(res, { data: items, meta, message: `${label} list retrieved` });
    }),
    getAdmin: asyncHandler(async (req, res) => {
      sendSuccess(res, { data: await service.get(req.params.id, { admin: true }), message: `${label} retrieved` });
    }),
    create: asyncHandler(async (req, res) => {
      const doc = await service.create(req.body, { adminId: req.admin.id });
      res.locals.auditResourceId = doc.id;
      sendCreated(res, doc, `${label} created successfully`);
    }),
    update: asyncHandler(async (req, res) => {
      const doc = await service.update(req.params.id, req.body, { adminId: req.admin.id });
      sendSuccess(res, { data: doc, message: `${label} updated successfully` });
    }),
    remove: asyncHandler(async (req, res) => {
      const doc = await service.remove(req.params.id);
      res.locals.auditResourceId = doc.id;
      sendSuccess(res, { data: null, message: `${label} deleted successfully` });
    }),
  };
}
