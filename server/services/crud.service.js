import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.util.js';
import { escapeRegex } from '../utils/sanitize.util.js';
import { generateUniqueSlug } from '../utils/slug.util.js';
import { parsePagination, paginationMeta, parseSort } from '../helpers/pagination.helper.js';

const isObjectId = (v) => mongoose.isValidObjectId(v) && /^[a-f\d]{24}$/i.test(String(v));

/**
 * Generic, safe CRUD service. All filters are built from an allowlist; user values are only ever
 * used as literal values (never as operator objects) and search text is regex-escaped.
 */
export function createCrudService(Model, opts) {
  const {
    resource,
    searchFields = [],
    adminFilters = {}, // queryParam -> field
    publicFilters = {}, // queryParam -> field
    sortAllowed = ['displayOrder', 'createdAt'],
    defaultSort = { displayOrder: 1, createdAt: -1 },
    publicFilter = () => ({ isVisible: true }),
    refs = [], // [{ field, model, many }]
    slugFrom = null, // field used to generate slug; implies the model has a unique `slug`
    populate = null,
    publicPopulate = null,
    beforeSave = null, // (data, existingDoc|null) => void
    onDeleteCheck = null, // async (doc) => void, throws ApiError.conflict to block
  } = opts;

  function buildFilter(query, admin) {
    const filter = admin ? {} : { ...publicFilter() };
    const map = admin ? { ...publicFilters, ...adminFilters } : publicFilters;
    for (const [param, field] of Object.entries(map)) {
      const v = query[param];
      if (v !== undefined && v !== null && typeof v !== 'object') filter[field] = v;
    }
    if (query.q && searchFields.length) {
      const rx = new RegExp(escapeRegex(String(query.q).slice(0, 100)), 'i');
      filter.$or = searchFields.map((f) => ({ [f]: rx }));
    }
    return filter;
  }

  async function assertRefs(data) {
    for (const { field, model, many } of refs) {
      const value = data[field];
      if (value === undefined || value === null) continue;
      const ids = many ? [...new Set(value.map(String))] : [String(value)];
      if (!ids.length) continue;
      // eslint-disable-next-line no-await-in-loop
      const found = await model.countDocuments({ _id: { $in: ids } });
      if (found !== ids.length) throw ApiError.unprocessable('Referenced record does not exist', [{ path: field, message: 'One or more referenced records were not found' }]);
    }
  }

  async function list(query = {}, { admin = false } = {}) {
    const { page, limit, skip } = parsePagination(query);
    const filter = buildFilter(query, admin);
    const sort = parseSort(query.sort, sortAllowed, defaultSort);
    let q = Model.find(filter).sort(sort).skip(skip).limit(limit);
    const pop = admin ? populate : publicPopulate ?? populate;
    if (pop) q = q.populate(pop);
    const [items, total] = await Promise.all([q.lean(), Model.countDocuments(filter)]);
    return { items, meta: paginationMeta(total, page, limit) };
  }

  async function get(idOrSlug, { admin = false } = {}) {
    const filter = admin ? {} : { ...publicFilter() };
    if (isObjectId(idOrSlug)) filter._id = idOrSlug;
    else if (slugFrom) filter.slug = String(idOrSlug).toLowerCase();
    else throw ApiError.notFound(`${resource} not found`);
    let q = Model.findOne(filter);
    const pop = admin ? populate : publicPopulate ?? populate;
    if (pop) q = q.populate(pop);
    const doc = await q.lean();
    if (!doc) throw ApiError.notFound(`${resource} not found`);
    return doc;
  }

  async function create(data) {
    const payload = { ...data };
    await assertRefs(payload);
    if (slugFrom) {
      if (payload.slug) {
        if (await Model.exists({ slug: payload.slug })) throw ApiError.conflict('Slug already in use', [{ path: 'slug', message: 'Must be unique' }]);
      } else {
        payload.slug = await generateUniqueSlug(Model, payload[slugFrom]);
      }
    }
    beforeSave?.(payload, null);
    return Model.create(payload);
  }

  async function update(id, data) {
    const doc = await Model.findById(id);
    if (!doc) throw ApiError.notFound(`${resource} not found`);
    const payload = { ...data };
    await assertRefs(payload);
    if (slugFrom && payload.slug && payload.slug !== doc.slug) {
      if (await Model.exists({ slug: payload.slug, _id: { $ne: doc._id } })) throw ApiError.conflict('Slug already in use', [{ path: 'slug', message: 'Must be unique' }]);
    }
    beforeSave?.(payload, doc);
    doc.set(payload);
    await doc.save();
    return doc;
  }

  async function remove(id) {
    const doc = await Model.findById(id);
    if (!doc) throw ApiError.notFound(`${resource} not found`);
    await onDeleteCheck?.(doc);
    await doc.deleteOne();
    return doc;
  }

  return { list, get, create, update, remove, buildFilter, Model };
}
