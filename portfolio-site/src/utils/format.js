export const formatDate = (value, options = { year: 'numeric', month: 'short', day: 'numeric' }) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return options.timeStyle ? date.toLocaleString(undefined, options) : date.toLocaleDateString(undefined, options);
};
export const formatMonthYear = (value) => formatDate(value, { year: 'numeric', month: 'short' });
export const techName = (item) => (typeof item === 'string' ? item : item?.name);
export const whatsappLink = (number) => {
  const digits = String(number || '').replace(/\D/g, '');
  return digits ? `https://wa.me/${digits}` : '';
};
export const STATUS_LABELS = { planning: 'Planning', in_progress: 'In progress', researching: 'Researching', testing: 'Testing', completed: 'Completed', on_hold: 'On hold' };
export const AVAILABILITY_LABELS = { available: 'Available for work', open_to_opportunities: 'Open to opportunities', freelancing: 'Available for freelance', employed: 'Currently employed', not_available: 'Not available' };
