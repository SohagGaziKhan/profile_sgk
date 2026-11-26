import Category from '../model/category.model.js';
import Blog from '../model/blog.model.js';
import { ApiError } from '../utils/ApiError.util.js';
import { createCrudService } from './crud.service.js';

export default createCrudService(Category, {
  resource: 'category',
  searchFields: ['name'],
  sortAllowed: ['name', 'createdAt'],
  defaultSort: { name: 1 },
  publicFilter: () => ({}),
  slugFrom: 'name',
  async onDeleteCheck(doc) {
    const n = await Blog.countDocuments({ category: doc._id });
    if (n) throw ApiError.conflict('Category is still used by blog posts', [{ path: 'id', message: `Used by ${n} post(s)` }]);
  },
});
