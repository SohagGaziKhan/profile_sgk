import Education from '../model/education.model.js';
import { ApiError } from '../utils/ApiError.util.js';
import { createCrudService } from './crud.service.js';

export default createCrudService(Education, {
  resource: 'education',
  searchFields: ['institution', 'degree', 'subject'],
  adminFilters: { visible: 'isVisible' },
  sortAllowed: ['startYear', 'endYear', 'displayOrder', 'createdAt'],
  defaultSort: { displayOrder: 1, startYear: -1 },
  beforeSave(data, existing) {
    const start = data.startYear ?? existing?.startYear;
    const end = data.endYear !== undefined ? data.endYear : existing?.endYear;
    if (start && end && end < start) throw ApiError.unprocessable('Validation failed', [{ path: 'endYear', message: 'endYear must not be before startYear' }]);
  },
});
