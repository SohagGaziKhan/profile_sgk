import service from '../services/skill.service.js';
import { createCrudController } from './crud.controller.js';

export default createCrudController(service, { label: 'Skill' });
