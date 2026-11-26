import service from '../services/research.service.js';
import { createCrudController } from './crud.controller.js';

export default createCrudController(service, { label: 'Research' });
