// Schema for the admin CRUD forms. Field names match the backend Zod validators exactly; the server remains the source of truth.
const t = (name, label, extra = {}) => ({ name, label, type: 'text', ...extra });
const ta = (name, label, extra = {}) => ({ name, label, type: 'textarea', ...extra });
const bool = (name, label, extra = {}) => ({ name, label, type: 'bool', ...extra });
const list = (name, label, hint = 'One item per line') => ({ name, label, type: 'list', hint });
const date = (name, label, extra = {}) => ({ name, label, type: 'date', ...extra });
const order = { name: 'displayOrder', label: 'Display order', type: 'number', nullable: false };
const visible = bool('isVisible', 'Visible on the website', { defaultValue: true });

export const RESOURCES = [
  {
    key: 'projects', label: 'Projects', title: 'title', subtitle: 'status',
    fields: [
      t('title', 'Title', { required: true }), t('slug', 'URL slug', { hint: 'Leave empty to generate from the title', omitIfEmpty: true }),
      ta('shortDescription', 'Short description', { required: true, rows: 3 }),
      t('category', 'Category', { hint: 'e.g. Full-Stack Development, Cybersecurity, DevOps, SEO Tools', datalist: ['Full-Stack Development', 'Cybersecurity', 'DevOps', 'SEO Tools'] }),
      { name: 'status', label: 'Publish status', type: 'select', options: ['draft', 'published', 'archived'], defaultValue: 'draft' },
      { name: 'projectStatus', label: 'Project status', type: 'select', options: ['', 'planning', 'in_progress', 'testing', 'completed', 'on_hold'] },
      bool('isFeatured', 'Featured'),
      { name: 'featuredImage', label: 'Cover image', type: 'image' },
      { name: 'gallery', label: 'Gallery images', type: 'gallery' },
      t('githubUrl', 'GitHub URL'), t('liveDemoUrl', 'Live demo URL'),
      { name: 'technologies', label: 'Technologies', type: 'refs', source: 'technologies' },
      list('features', 'Features'),
      ta('problemStatement', 'Problem statement', { rows: 4 }), ta('solutions', 'Solution', { rows: 4 }), ta('architecture', 'Architecture', { rows: 4 }),
      ta('developmentProcess', 'Development process', { rows: 4 }), ta('challenges', 'Challenges', { rows: 4 }), ta('lessonsLearned', 'Lessons learned', { rows: 4 }),
      ta('securityImplementation', 'Security implementation', { rows: 3 }),
      { name: 'relatedProjects', label: 'Related projects', type: 'refs', source: 'projects' },
      order,
    ],
  },
  {
    key: 'experience', label: 'Experience', title: 'jobTitle', subtitle: 'company',
    fields: [
      t('jobTitle', 'Job title', { required: true }), t('company', 'Company', { required: true }),
      { name: 'employmentType', label: 'Employment type', type: 'select', options: ['full_time', 'part_time', 'contract', 'freelance', 'internship', 'volunteer'], defaultValue: 'full_time' },
      t('location', 'Location'), date('startDate', 'Start date', { required: true }), date('endDate', 'End date', { nullable: true }),
      bool('isCurrent', 'Currently working here'), ta('description', 'Description', { rows: 4 }),
      list('responsibilities', 'Responsibilities'), list('technologies', 'Technologies used'),
      { name: 'companyLogo', label: 'Company logo (optional)', type: 'image' }, order, visible,
    ],
  },
  {
    key: 'education', label: 'Education', title: 'degree', subtitle: 'institution',
    fields: [
      t('institution', 'Institution', { required: true }), t('degree', 'Degree', { required: true }), t('subject', 'Department / subject'),
      { name: 'startYear', label: 'Start year', type: 'number', required: true }, { name: 'endYear', label: 'End year', type: 'number', nullable: true },
      { name: 'academicStatus', label: 'Status', type: 'select', options: ['completed', 'ongoing', 'paused', 'discontinued'], defaultValue: 'completed' },
      t('location', 'Location'), ta('description', 'Description', { rows: 3 }), { name: 'institutionLogo', label: 'Institution logo (optional)', type: 'image' }, order, visible,
    ],
  },
  {
    key: 'skills', label: 'Skills', title: 'name', subtitle: 'category',
    fields: [
      t('name', 'Skill', { required: true }),
      t('category', 'Category', { datalist: ['Full-Stack Development', 'DevOps & Infrastructure', 'Cybersecurity', 'SEO'] }),
      ta('description', 'Description (optional)', { rows: 2 }), order, visible,
    ],
  },
  {
    key: 'certifications', label: 'Certifications', title: 'name', subtitle: 'issuer',
    fields: [
      t('name', 'Title', { required: true }), t('issuer', 'Issuing organization', { required: true }),
      date('issueDate', 'Issue date', { required: true }), date('expiryDate', 'Expiry date', { nullable: true }),
      t('credentialId', 'Credential ID'), t('verificationUrl', 'Credential URL'), { name: 'certificateImage', label: 'Certificate image', type: 'image' },
      ta('description', 'Description', { rows: 3 }), order, visible,
    ],
  },
  {
    key: 'current-work', label: 'Currently working on', title: 'name', subtitle: 'status',
    fields: [
      t('name', 'Name', { required: true }), ta('description', 'Description', { rows: 3 }),
      { name: 'status', label: 'Status', type: 'select', options: ['planning', 'in_progress', 'researching', 'testing', 'completed', 'on_hold'], defaultValue: 'in_progress' },
      { name: 'progress', label: 'Progress % (leave empty to hide)', type: 'number', nullable: true },
      list('technologies', 'Technologies'), date('startDate', 'Start date', { nullable: true }), t('projectUrl', 'Related project URL'),
      { name: 'thumbnail', label: 'Thumbnail (optional)', type: 'image' }, order, visible,
    ],
  },
  {
    key: 'social-links', label: 'Social links', title: 'platform', subtitle: 'url',
    fields: [
      { name: 'platform', label: 'Platform', type: 'select', options: ['github', 'linkedin', 'facebook', 'instagram', 'youtube', 'twitter', 'medium', 'devto', 'stackoverflow', 'website', 'other'], defaultValue: 'github' },
      t('label', 'Display label (optional)'), t('url', 'Profile URL', { required: true }), t('username', 'Username'), order, visible,
    ],
  },
  {
    key: 'services', label: 'Services', title: 'title', subtitle: 'category',
    fields: [
      t('title', 'Title', { required: true }), t('slug', 'URL slug', { omitIfEmpty: true }), t('category', 'Category'),
      ta('shortDescription', 'Short description', { required: true, rows: 3 }), ta('fullDescription', 'Full description', { rows: 6 }),
      t('icon', 'Icon'), list('deliverables', 'Deliverables'), order, visible,
    ],
  },
  { key: 'technologies', label: 'Technologies', title: 'name', subtitle: 'category', json: true },
  { key: 'research', label: 'Research', title: 'title', subtitle: 'status', json: true },
];
