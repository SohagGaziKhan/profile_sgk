import service from '../services/certification.service.js';
import { createCrudController } from './crud.controller.js';

export default createCrudController(service, { label: 'Certification' });
