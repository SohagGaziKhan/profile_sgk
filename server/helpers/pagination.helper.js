export const DEFAULT_LIMIT = 10;
export const MAX_LIMIT = 100;

export function parsePagination(query = {}) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(MAX_LIMIT, Math.max(1, parseInt(query.limit, 10) || DEFAULT_LIMIT));
  return { page, limit, skip: (page - 1) * limit };
}

export function paginationMeta(total, page, limit) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return { total, page, limit, totalPages, hasNextPage: page < totalPages, hasPrevPage: page > 1 };
}

/** Parses "-createdAt" / "title" against an allowlist. Returns a Mongo sort object. */
export function parseSort(sortParam, allowed = [], fallback = { createdAt: -1 }) {
  if (!sortParam) return fallback;
  const sort = {};
  for (const part of String(sortParam).split(',').slice(0, 3)) {
    const desc = part.startsWith('-');
    const field = desc ? part.slice(1) : part;
    if (allowed.includes(field)) sort[field] = desc ? -1 : 1;
  }
  return Object.keys(sort).length ? sort : fallback;
}
