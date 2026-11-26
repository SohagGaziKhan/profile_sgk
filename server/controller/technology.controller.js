import service from '../services/technology.service.js';
import { createCrudController } from './crud.controller.js';

export default createCrudController(service, { label: 'Technology' });
