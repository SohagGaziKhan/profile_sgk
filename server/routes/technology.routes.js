import controller from '../controller/technology.controller.js';
import { createCrudRouter } from './crud.routes.js';
import { createTechnologySchema, updateTechnologySchema, technologyQuerySchema } from '../validators/technology.validator.js';

export default createCrudRouter({
  controller,
  resource: 'technology',
  schemas: { create: createTechnologySchema, update: updateTechnologySchema, query: technologyQuerySchema },
});
