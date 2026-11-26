import Experience from '../model/experience.model.js';
import { ApiError } from '../utils/ApiError.util.js';
import { createCrudService } from './crud.service.js';

export default createCrudService(Experience, {
  resource: 'experience',
  searchFields: ['jobTitle', 'company', 'description'],
  adminFilters: { visible: 'isVisible' },
  sortAllowed: ['startDate', 'endDate', 'displayOrder', 'createdAt'],
  defaultSort: { displayOrder: 1, startDate: -1 },
  beforeSave(data, existing) {
    const isCurrent = data.isCurrent ?? existing?.isCurrent;
    if (isCurrent) data.endDate = null;
    const start = data.startDate ?? existing?.startDate;
    const end = data.endDate !== undefined ? data.endDate : existing?.endDate;
    if (start && end && end < start) throw ApiError.unprocessable('Validation failed', [{ path: 'endDate', message: 'endDate must not be before startDate' }]);
  },
});
