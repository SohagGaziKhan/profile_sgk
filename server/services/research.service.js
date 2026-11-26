import Research from '../model/research.model.js';
import Project from '../model/project.model.js';
import { createCrudService } from './crud.service.js';

export default createCrudService(Research, {
  resource: 'research',
  searchFields: ['title', 'abstract', 'category'],
  publicFilters: { category: 'category' },
  adminFilters: { status: 'status' },
  sortAllowed: ['publishedAt', 'title', 'displayOrder', 'createdAt'],
  defaultSort: { displayOrder: 1, publishedAt: -1 },
  publicFilter: () => ({ status: 'published', publishedAt: { $lte: new Date() } }),
  slugFrom: 'title',
  refs: [{ field: 'relatedProjects', model: Project, many: true }],
  populate: { path: 'relatedProjects', select: 'title slug status' },
  publicPopulate: { path: 'relatedProjects', match: { status: 'published' }, select: 'title slug' },
  beforeSave(data, existing) {
    const status = data.status ?? existing?.status;
    if (status === 'published' && !(data.publishedAt ?? existing?.publishedAt)) data.publishedAt = new Date();
  },
});
