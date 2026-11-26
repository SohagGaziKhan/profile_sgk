import service from '../services/currentWork.service.js';
import { createCrudController } from './crud.controller.js';

export default createCrudController(service, { label: 'Current work' });
