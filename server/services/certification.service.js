import Certification from '../model/certification.model.js';
import { createCrudService } from './crud.service.js';

export default createCrudService(Certification, {
  resource: 'certification',
  searchFields: ['name', 'issuer', 'credentialId'],
  adminFilters: { visible: 'isVisible' },
  sortAllowed: ['issueDate', 'name', 'displayOrder', 'createdAt'],
  defaultSort: { displayOrder: 1, issueDate: -1 },
});
