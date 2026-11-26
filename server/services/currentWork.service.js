import CurrentWork from '../model/currentWork.model.js';
import { createCrudService } from './crud.service.js';

export default createCrudService(CurrentWork, {
  resource: 'current work',
  searchFields: ['name', 'description'],
  publicFilters: { status: 'status' },
  adminFilters: { visible: 'isVisible', status: 'status' },
  sortAllowed: ['displayOrder', 'startDate', 'createdAt'],
  defaultSort: { displayOrder: 1, startDate: -1 },
});
