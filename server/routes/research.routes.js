import controller from '../controller/research.controller.js';
import { createCrudRouter } from './crud.routes.js';
import { createResearchSchema, updateResearchSchema, researchQuerySchema } from '../validators/research.validator.js';

export default createCrudRouter({
  controller,
  resource: 'research',
  schemas: { create: createResearchSchema, update: updateResearchSchema, query: researchQuerySchema },
});
