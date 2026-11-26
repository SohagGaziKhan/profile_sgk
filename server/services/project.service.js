import Project from '../model/project.model.js';
import Technology from '../model/technology.model.js';
import Research from '../model/research.model.js';
import { ApiError } from '../utils/ApiError.util.js';
import { projectLinkIssues } from '../validators/project.validator.js';
import { createCrudService } from './crud.service.js';

export default createCrudService(Project, {
  resource: 'project',
  searchFields: ['title', 'shortDescription', 'category'],
  publicFilters: { category: 'category', technology: 'technologies', featured: 'isFeatured' },
  adminFilters: { status: 'status' },
  sortAllowed: ['publishedAt', 'title', 'displayOrder', 'createdAt', 'updatedAt'],
  defaultSort: { isFeatured: -1, displayOrder: 1, publishedAt: -1 },
  // Public visitors only ever see published projects whose publication date has arrived.
  publicFilter: () => ({ status: 'published', publishedAt: { $lte: new Date() } }),
  slugFrom: 'title',
  refs: [{ field: 'technologies', model: Technology, many: true }, { field: 'relatedProjects', model: Project, many: true }],
  populate: [{ path: 'technologies', select: 'name icon category documentationUrl' }, { path: 'relatedProjects', select: 'title slug featuredImage shortDescription category' }],
  publicPopulate: [
    { path: 'technologies', match: { isVisible: true }, select: 'name icon category documentationUrl' },
    { path: 'relatedProjects', match: { status: 'published' }, select: 'title slug featuredImage shortDescription category' },
  ],
  beforeSave(data, existing) {
    // Re-validate the three independent links on the merged (existing + incoming) values.
    const merged = {
      githubUrl: data.githubUrl ?? existing?.githubUrl ?? '',
      liveDemoUrl: data.liveDemoUrl ?? existing?.liveDemoUrl ?? '',
      supportUrl: data.supportUrl ?? existing?.supportUrl ?? '',
    };
    const issues = projectLinkIssues(merged);
    if (issues.length) throw ApiError.unprocessable('Validation failed', issues);

    const status = data.status ?? existing?.status;
    if (status === 'published' && !(data.publishedAt ?? existing?.publishedAt)) data.publishedAt = new Date();
  },
  async onDeleteCheck(doc) {
    const n = await Research.countDocuments({ relatedProjects: doc._id });
    if (n) throw ApiError.conflict('Project is referenced by research entries', [{ path: 'id', message: `Referenced by ${n} research entr${n === 1 ? 'y' : 'ies'}` }]);
  },
});
