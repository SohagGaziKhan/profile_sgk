import service from '../services/experience.service.js';
import { createCrudController } from './crud.controller.js';

export default createCrudController(service, { label: 'Experience' });
