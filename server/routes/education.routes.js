import controller from '../controller/education.controller.js';
import { createCrudRouter } from './crud.routes.js';
import { createEducationSchema, updateEducationSchema, educationQuerySchema } from '../validators/education.validator.js';

export default createCrudRouter({
  controller,
  resource: 'education',
  schemas: { create: createEducationSchema, update: updateEducationSchema, query: educationQuerySchema },
});
