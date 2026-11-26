import service from '../services/education.service.js';
import { createCrudController } from './crud.controller.js';

export default createCrudController(service, { label: 'Education' });
