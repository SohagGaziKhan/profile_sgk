import service from '../services/socialLink.service.js';
import { createCrudController } from './crud.controller.js';

export default createCrudController(service, { label: 'Social link' });
