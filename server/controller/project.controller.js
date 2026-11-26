import service from '../services/project.service.js';
import { createCrudController } from './crud.controller.js';

export default createCrudController(service, { label: 'Project' });
