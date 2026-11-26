import { recordAudit } from '../services/audit.service.js';

/**
 * audit('project.created', 'project') — records the outcome once the response finishes.
 * Controllers may set res.locals.auditResourceId / res.locals.auditMeta.
 * Only field NAMES from the body are recorded, never values.
 */
export const audit = (action, resourceType) => (req, res, next) => {
  res.on('finish', () => {
    const bodyKeys = req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body) ? Object.keys(req.body).slice(0, 40).map((k) => k.slice(0, 60)) : [];
    recordAudit({
      adminId: req.admin?.id || null,
      action,
      resourceType,
      resourceId: res.locals.auditResourceId || req.params?.id || req.params?.key || req.params?.pageKey || null,
      requestId: req.id,
      result: res.statusCode < 400 ? 'success' : 'failure',
      statusCode: res.statusCode,
      metadata: { method: req.method, changedFields: bodyKeys, ...(res.locals.auditMeta || {}) },
    });
  });
  next();
};
