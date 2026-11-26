import { ZodError } from 'zod';
import mongoose from 'mongoose';
import multer from 'multer';
import logger from '../logging/logger.js';
import { sendError } from '../helpers/response.helper.js';
import { ApiError } from '../utils/ApiError.util.js';
import { sanitizeForLog } from '../logging/logSanitizer.js';

export function notFound(req, _res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl.split('?')[0]}`));
}

function normalize(err) {
  if (err instanceof ApiError) return err;
  if (err instanceof ZodError) {
    return ApiError.unprocessable('Validation failed', err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })));
  }
  if (err instanceof mongoose.Error.ValidationError) {
    return ApiError.unprocessable('Validation failed', Object.values(err.errors).map((e) => ({ path: e.path, message: e.message })));
  }
  if (err instanceof mongoose.Error.CastError) return ApiError.badRequest('Invalid identifier or value');
  if (err?.code === 11000) {
    const fields = Object.keys(err.keyPattern || {});
    return ApiError.conflict('A record with the same unique value already exists', fields.map((f) => ({ path: f, message: 'Must be unique' })));
  }
  if (err?.type === 'entity.parse.failed') return ApiError.badRequest('Malformed JSON body');
  if (err?.type === 'entity.too.large' || err?.status === 413) return new ApiError(413, 'Request body too large');
  if (err instanceof multer.MulterError) return ApiError.badRequest(`Upload rejected: ${err.code}`);
  // Errors from express/send/body-parser that carry a 4xx status (e.g. static file 404, 416)
  const http = err?.status ?? err?.statusCode;
  if (Number.isInteger(http) && http >= 400 && http < 500) return new ApiError(http, http === 404 ? 'Resource not found' : 'Request failed');
  if (err?.message === 'Audit logs are immutable') return ApiError.forbidden('Audit logs are immutable');
  return null;
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  const known = normalize(err);
  const status = known?.statusCode ?? 500;
  const log = req.log || logger;

  if (status >= 500) log.error({ err, req: { method: req.method, url: req.originalUrl?.split('?')[0] } }, 'Unhandled error');
  else log.info({ status, message: known.message, meta: sanitizeForLog({ path: req.originalUrl?.split('?')[0] }) }, 'Request rejected');

  // Clients only ever see sanitized, expected messages. No stack traces, paths, or DB details.
  const message = known && known.expose ? known.message : status >= 500 ? 'Internal server error' : known?.message || 'Request failed';
  return sendError(res, { status, message, errors: known?.expose ? known.errors || [] : [] });
}
