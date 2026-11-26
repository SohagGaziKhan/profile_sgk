import controller from '../controller/skill.controller.js';
import { createCrudRouter } from './crud.routes.js';
import { createSkillSchema, updateSkillSchema, skillQuerySchema } from '../validators/skill.validator.js';

export default createCrudRouter({
  controller,
  resource: 'skill',
  schemas: { create: createSkillSchema, update: updateSkillSchema, query: skillQuerySchema },
});
