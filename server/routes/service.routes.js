import { createCrudRouter } from './crud.routes.js';
import { createCrudController } from '../controller/crud.controller.js';
import { createCrudService } from '../services/crud.service.js';
import Service from '../model/service.model.js';
import { createServiceSchema, updateServiceSchema, serviceQuerySchema } from '../validators/service.validator.js';

const service = createCrudService(Service, {
  resource: 'service',
  searchFields: ['title', 'category', 'shortDescription'],
  publicFilters: { category: 'category' },
  adminFilters: { visible: 'isVisible' },
  slugFrom: 'title',
});

export default createCrudRouter({
  controller: createCrudController(service, { label: 'Service' }),
  resource: 'service',
  schemas: { create: createServiceSchema, update: updateServiceSchema, query: serviceQuerySchema },
});
