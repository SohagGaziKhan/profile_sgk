import AuditLog from '../model/auditLog.model.js';
import logger from '../logging/logger.js';
import { sanitizeForLog } from '../logging/logSanitizer.js';
import { parsePagination, paginationMeta } from '../helpers/pagination.helper.js';

/** Writes an append-only audit record. Never throws: audit failure must not break the request, but it is logged. */
export async function recordAudit({ adminId = null, actorType, action, resourceType, resourceId = null, requestId = null, result = 'success', statusCode, metadata = {} }) {
  try {
    await AuditLog.create({
      actorType: actorType || (adminId ? 'admin' : 'system'),
      adminId,
      action,
      resourceType,
      resourceId: resourceId ? String(resourceId) : null,
      requestId,
      result,
      statusCode,
      metadata: sanitizeForLog(metadata), // credentials/tokens redacted; request bodies are never passed in
    });
  } catch (err) {
    logger.error({ err, action, resourceType }, 'Failed to write audit log');
  }
}

export async function listAudit(query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {};
  if (query.action) filter.action = String(query.action);
  if (query.resourceType) filter.resourceType = String(query.resourceType);
  if (query.result) filter.result = String(query.result);
  const [items, total] = await Promise.all([
    AuditLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('adminId', 'email name').lean(),
    AuditLog.countDocuments(filter),
  ]);
  return { items, meta: paginationMeta(total, page, limit) };
}

export const recentAudit = (n = 10) => AuditLog.find().sort({ createdAt: -1 }).limit(n).select('-metadata').lean();
