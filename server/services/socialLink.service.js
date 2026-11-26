import SocialLink from '../model/socialLink.model.js';
import { createCrudService } from './crud.service.js';

export default createCrudService(SocialLink, {
  resource: 'social link',
  searchFields: ['platform', 'label', 'username'],
  adminFilters: { visible: 'isVisible' },
  sortAllowed: ['displayOrder', 'platform', 'createdAt'],
  defaultSort: { displayOrder: 1, createdAt: 1 },
});
