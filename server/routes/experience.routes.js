import controller from '../controller/experience.controller.js';
import { createCrudRouter } from './crud.routes.js';
import { createExperienceSchema, updateExperienceSchema, experienceQuerySchema } from '../validators/experience.validator.js';

export default createCrudRouter({
  controller,
  resource: 'experience',
  schemas: { create: createExperienceSchema, update: updateExperienceSchema, query: experienceQuerySchema },
});
