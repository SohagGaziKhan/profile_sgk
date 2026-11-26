import controller from '../controller/currentWork.controller.js';
import { createCrudRouter } from './crud.routes.js';
import { createCurrentWorkSchema, updateCurrentWorkSchema, currentWorkQuerySchema } from '../validators/currentWork.validator.js';

export default createCrudRouter({
  controller,
  resource: 'current_work',
  schemas: { create: createCurrentWorkSchema, update: updateCurrentWorkSchema, query: currentWorkQuerySchema },
});
