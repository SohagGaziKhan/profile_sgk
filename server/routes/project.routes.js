import controller from '../controller/project.controller.js';
import { createCrudRouter } from './crud.routes.js';
import { createProjectSchema, updateProjectSchema, projectQuerySchema } from '../validators/project.validator.js';

export default createCrudRouter({
  controller,
  resource: 'project',
  schemas: { create: createProjectSchema, update: updateProjectSchema, query: projectQuerySchema },
});
