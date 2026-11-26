import Technology from '../model/technology.model.js';
import Skill from '../model/skill.model.js';
import Project from '../model/project.model.js';
import { ApiError } from '../utils/ApiError.util.js';
import { createCrudService } from './crud.service.js';

export default createCrudService(Technology, {
  resource: 'technology',
  searchFields: ['name', 'category', 'description'],
  publicFilters: { category: 'category' },
  adminFilters: { visible: 'isVisible' },
  sortAllowed: ['displayOrder', 'name', 'category', 'createdAt'],
  defaultSort: { category: 1, displayOrder: 1, name: 1 },
  async onDeleteCheck(doc) {
    const [skills, projects] = await Promise.all([Skill.countDocuments({ technologies: doc._id }), Project.countDocuments({ technologies: doc._id })]);
    if (skills || projects) {
      throw ApiError.conflict('Technology is still referenced and cannot be deleted', [{ path: 'id', message: `Used by ${skills} skill(s) and ${projects} project(s)` }]);
    }
  },
});
