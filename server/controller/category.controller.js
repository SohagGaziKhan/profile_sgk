import service from '../services/category.service.js';
import { createCrudController } from './crud.controller.js';

export default createCrudController(service, { label: 'Category' });
