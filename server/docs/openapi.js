// OpenAPI 3.0 document generated from a compact endpoint table (kept next to the routes it describes).
// [method, path, tag, summary, access] where access is "public" | "admin" | "auth"
const E = [
  ['post', '/auth/login', 'Auth', 'Super Admin login (sets HttpOnly cookies)', 'public'],
  ['post', '/auth/refresh', 'Auth', 'Rotate refresh token', 'public'],
  ['post', '/auth/logout', 'Auth', 'Revoke the current session', 'public'],
  ['get', '/auth/status', 'Auth', 'Authentication status', 'public'],
  ['post', '/auth/change-password', 'Auth', 'Change password', 'admin'],
  ['post', '/auth/forgot-password', 'Auth', 'Request a password reset', 'public'],
  ['post', '/auth/reset-password', 'Auth', 'Complete a password reset', 'public'],

  ['get', '/site', 'Site', 'Public site name, tagline and logo', 'public'],
  ['get', '/profile', 'Profile', 'Public profile', 'public'],
  ['get', '/profile/admin', 'Profile', 'Full profile', 'admin'],
  ['post', '/profile', 'Profile', 'Create profile', 'admin'],
  ['put', '/profile', 'Profile', 'Update profile', 'admin'],
  ['delete', '/profile', 'Profile', 'Delete profile', 'admin'],
];

const crud = (path, tag, extraPublic = []) => [
  ['get', path, tag, `List ${tag.toLowerCase()} (public)`, 'public'],
  ['get', `${path}/{idOrSlug}`, tag, `Get one ${tag.toLowerCase()} (public)`, 'public'],
  ['get', `${path}/admin/list`, tag, 'List all including hidden/drafts', 'admin'],
  ['get', `${path}/admin/{id}`, tag, 'Get one (admin)', 'admin'],
  ['post', path, tag, 'Create', 'admin'],
  ['put', `${path}/{id}`, tag, 'Update', 'admin'],
  ['patch', `${path}/{id}`, tag, 'Partial update', 'admin'],
  ['delete', `${path}/{id}`, tag, 'Delete', 'admin'],
  ...extraPublic,
];
for (const [p, t] of [['/skills', 'Skills'], ['/technologies', 'Technologies'], ['/projects', 'Projects'], ['/experience', 'Experience'], ['/education', 'Education'], ['/certifications', 'Certifications'], ['/research', 'Research'], ['/blogs/categories', 'Categories']]) E.push(...crud(p, t));

E.push(
  ['get', '/blogs', 'Blogs', 'Published blogs (search, category, tag, featured, pagination)', 'public'],
  ['get', '/blogs/featured', 'Blogs', 'Featured blogs', 'public'],
  ['get', '/blogs/{slug}', 'Blogs', 'Published blog by slug', 'public'],
  ['get', '/blogs/{slug}/related', 'Blogs', 'Related blogs', 'public'],
  ['get', '/blogs/admin/list', 'Blogs', 'All blogs, any status', 'admin'],
  ['get', '/blogs/admin/{id}', 'Blogs', 'Blog by id', 'admin'],
  ['get', '/blogs/admin/{id}/preview', 'Blogs', 'Preview any blog', 'admin'],
  ['post', '/blogs', 'Blogs', 'Create blog (draft/published/scheduled)', 'admin'],
  ['put', '/blogs/{id}', 'Blogs', 'Update blog', 'admin'],
  ['delete', '/blogs/{id}', 'Blogs', 'Delete blog', 'admin'],
  ['post', '/blogs/{id}/publish', 'Blogs', 'Publish now', 'admin'],
  ['post', '/blogs/{id}/unpublish', 'Blogs', 'Return to draft', 'admin'],
  ['post', '/blogs/{id}/schedule', 'Blogs', 'Schedule publication', 'admin'],

  ['get', '/theme', 'Theme', 'Public theme (falls back to defaults)', 'public'],
  ['get', '/theme/admin', 'Theme', 'Admin theme with history summary', 'admin'],
  ['get', '/theme/admin/history', 'Theme', 'Full version history', 'admin'],
  ['put', '/theme', 'Theme', 'Update theme (partial)', 'admin'],
  ['post', '/theme/restore-default', 'Theme', 'Restore default theme', 'admin'],
  ['post', '/theme/restore', 'Theme', 'Restore a previous version', 'admin'],

  ['get', '/layout', 'Layout', 'Public layout', 'public'],
  ['get', '/layout/admin', 'Layout', 'Admin layout + available sections', 'admin'],
  ['put', '/layout', 'Layout', 'Update layout', 'admin'],
  ['post', '/layout/reset', 'Layout', 'Reset layout', 'admin'],

  ['get', '/seo', 'SEO', 'Global + page SEO', 'public'],
  ['get', '/seo/pages/{pageKey}', 'SEO', 'Page SEO merged with global', 'public'],
  ['get', '/seo/sitemap', 'SEO', 'Sitemap entries', 'public'],
  ['put', '/seo/global', 'SEO', 'Update global SEO', 'admin'],
  ['put', '/seo/pages/{pageKey}', 'SEO', 'Update page SEO', 'admin'],
  ['delete', '/seo/pages/{pageKey}', 'SEO', 'Remove page SEO', 'admin'],

  ['get', '/media', 'Media', 'List media', 'admin'],
  ['get', '/media/{id}', 'Media', 'Media detail with usage', 'admin'],
  ['post', '/media/upload', 'Media', 'Upload image/document (multipart field "file")', 'admin'],
  ['post', '/media/resume', 'Media', 'Upload/replace resume (PDF/DOCX)', 'admin'],
  ['patch', '/media/{id}', 'Media', 'Update alt text/title', 'admin'],
  ['delete', '/media/{id}', 'Media', 'Delete (409 if in use unless ?force=true)', 'admin'],

  ['post', '/contact', 'Contact', 'Submit contact form', 'public'],
  ['get', '/contact/info', 'Contact', 'Public contact info', 'public'],
  ['get', '/contact/info/admin', 'Contact', 'Full contact info', 'admin'],
  ['put', '/contact/info', 'Contact', 'Update contact info', 'admin'],
  ['get', '/contact/messages', 'Contact', 'List messages', 'admin'],
  ['get', '/contact/messages/{id}', 'Contact', 'Get message', 'admin'],
  ['patch', '/contact/messages/{id}/status', 'Contact', 'Set message status', 'admin'],
  ['delete', '/contact/messages/{id}', 'Contact', 'Delete message', 'admin'],

  ['get', '/admin/dashboard', 'Admin', 'Dashboard statistics', 'admin'],
  ['get', '/admin/settings', 'Admin', 'All settings', 'admin'],
  ['get', '/admin/settings/{key}', 'Admin', 'One setting (site|contactInfo|contactForm)', 'admin'],
  ['put', '/admin/settings/{key}', 'Admin', 'Update a setting', 'admin'],
  ['get', '/admin/audit-logs', 'Admin', 'Audit logs (read-only)', 'admin'],

  ['get', '/monitoring/health', 'Monitoring', 'Liveness', 'public'],
  ['get', '/monitoring/ready', 'Monitoring', 'Readiness (DB check)', 'public'],
  ['get', '/monitoring/diagnostics', 'Monitoring', 'Internal diagnostics', 'admin'],
  ['get', '/monitoring/metrics', 'Monitoring', 'Prometheus metrics', 'admin'],
);

export function buildOpenApi() {
  const paths = {};
  for (const [method, path, tag, summary, access] of E) {
    const params = [...path.matchAll(/\{(\w+)\}/g)].map((m) => ({ name: m[1], in: 'path', required: true, schema: { type: 'string' } }));
    paths[path] ||= {};
    paths[path][method] = {
      tags: [tag], summary, parameters: params,
      ...(access === 'admin' ? { security: [{ bearerAuth: [] }, { cookieAuth: [] }] } : {}),
      ...(['post', 'put', 'patch'].includes(method) ? { requestBody: { content: { 'application/json': { schema: { type: 'object' } } } } } : {}),
      responses: {
        200: { description: 'Success', content: { 'application/json': { schema: { $ref: '#/components/schemas/Success' } } } },
        ...(access === 'admin' ? { 401: { description: 'Unauthenticated' }, 403: { description: 'Forbidden / CSRF failure' } } : {}),
        422: { description: 'Validation failed', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
      },
    };
  }
  return {
    openapi: '3.0.3',
    info: { title: 'Portfolio Platform API', version: '1.0.0', description: 'Public reads are unauthenticated. Writes require the Super Admin (Bearer token or HttpOnly cookie + X-CSRF-Token).' },
    servers: [{ url: '/api/v1' }],
    paths,
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
        cookieAuth: { type: 'apiKey', in: 'cookie', name: 'access_token' },
      },
      schemas: {
        Success: { type: 'object', properties: { success: { type: 'boolean', example: true }, message: { type: 'string' }, data: {}, meta: { type: 'object' } } },
        Error: { type: 'object', properties: { success: { type: 'boolean', example: false }, message: { type: 'string' }, errors: { type: 'array', items: { type: 'object' } } } },
      },
    },
  };
}
