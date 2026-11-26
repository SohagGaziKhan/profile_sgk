import controller from '../controller/certification.controller.js';
import { createCrudRouter } from './crud.routes.js';
import { createCertificationSchema, updateCertificationSchema, certificationQuerySchema } from '../validators/certification.validator.js';

export default createCrudRouter({
  controller,
  resource: 'certification',
  schemas: { create: createCertificationSchema, update: updateCertificationSchema, query: certificationQuerySchema },
});
