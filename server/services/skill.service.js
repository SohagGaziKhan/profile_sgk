import Skill from '../model/skill.model.js';
import Technology from '../model/technology.model.js';
import { createCrudService } from './crud.service.js';

export default createCrudService(Skill, {
  resource: 'skill',
  searchFields: ['name', 'category', 'description'],
  publicFilters: { category: 'category' },
  adminFilters: { visible: 'isVisible' },
  sortAllowed: ['displayOrder', 'name', 'category', 'proficiency', 'createdAt'],
  defaultSort: { category: 1, displayOrder: 1, name: 1 },
  refs: [{ field: 'technologies', model: Technology, many: true }],
  populate: { path: 'technologies', select: 'name icon category' },
  publicPopulate: { path: 'technologies', match: { isVisible: true }, select: 'name icon category' },
});
