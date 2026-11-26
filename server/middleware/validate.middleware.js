import { ApiError } from '../utils/ApiError.util.js';

/**
 * validate({ params, query, body }) where each value is a zod schema or (req) => schema.
 * On success the parsed (sanitized, coerced) values REPLACE the raw ones, so handlers never see unvalidated input.
 */
export const validate = (schemas) => (req, _res, next) => {
  const errors = [];
  for (const part of ['params', 'query', 'body']) {
    const entry = schemas[part];
    if (!entry) continue;
    const schema = typeof entry === 'function' ? entry(req) : entry;
    const result = schema.safeParse(req[part] ?? {});
    if (result.success) {
      req[part] = result.data;
    } else {
      errors.push(...result.error.issues.map((i) => ({ location: part, path: i.path.join('.'), message: i.message })));
      break; // later schemas may depend on earlier parts (e.g. :key), so stop at the first failing part
    }
  }
  if (errors.length) return next(ApiError.unprocessable('Validation failed', errors));
  return next();
};
