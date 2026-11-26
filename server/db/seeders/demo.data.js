// DEMO / SAMPLE DATA ONLY. Kept separate from production defaults (defaults.seeder.js) on purpose.
// Every record is clearly labelled as a sample so it can never be mistaken for a real achievement, and
// `npm run seed:demo:remove` deletes exactly these records (matched by the markers below) and nothing else.
// Nothing here is a real employer, school, certificate or client. No images are included.

export const DEMO_SLUG_PREFIX = 'demo-';
export const DEMO_MARK = '(sample data)';
export const DEMO_CATEGORY = { name: 'Demo', slug: 'demo', description: 'Sample category for demo content.' };

export const demoTechnologies = [
  { name: 'React', category: 'Frontend' },
  { name: 'Node.js', category: 'Backend' },
  { name: 'MongoDB', category: 'Database' },
  { name: 'Docker', category: 'DevOps' },
  { name: 'Python', category: 'Security' },
];

export const demoSkills = [
  {
    name: `React interface development ${DEMO_MARK}`,
    category: 'Web Development',
    description: 'Sample skill entry showing how web-development skills appear on the domain page.',
    displayOrder: 900,
  },
  {
    name: `Authorized web security review ${DEMO_MARK}`,
    category: 'Cybersecurity',
    description: 'Sample skill entry for authorized, defensive web application security reviews.',
    displayOrder: 900,
  },
  {
    name: `Technical site audit ${DEMO_MARK}`,
    category: 'SEO',
    description: 'Sample skill entry showing technical SEO services and learning areas.',
    displayOrder: 900,
  },
];

export const demoServices = [
  {
    slug: `${DEMO_SLUG_PREFIX}web-applications`,
    title: `Web applications ${DEMO_MARK}`,
    category: 'web-development',
    shortDescription: 'Sample service: responsive web products connected to a maintainable backend.',
    fullDescription: 'Sample content showing a database-backed service detail page. Replace it with your own service information.',
    deliverables: ['Responsive interface', 'API and database integration', 'Deployment readiness review'],
    displayOrder: 900,
  },
  {
    slug: `${DEMO_SLUG_PREFIX}dashboards`,
    title: `Dashboards ${DEMO_MARK}`,
    category: 'web-development',
    shortDescription: 'Sample service: clear admin dashboards for managing records and workflows.',
    fullDescription: 'Sample content showing a database-backed service detail page. Replace it with your own service information.',
    deliverables: ['Admin workflow design', 'Content and record management', 'Responsive dashboard views'],
    displayOrder: 910,
  },
  {
    slug: `${DEMO_SLUG_PREFIX}apis-authentication`,
    title: `APIs and authentication ${DEMO_MARK}`,
    category: 'web-development',
    shortDescription: 'Sample service: structured APIs with validated requests and protected access.',
    fullDescription: 'Sample content showing a database-backed service detail page. Replace it with your own service information.',
    deliverables: ['REST API structure', 'Input validation', 'Authentication integration'],
    displayOrder: 920,
  },
  {
    slug: `${DEMO_SLUG_PREFIX}performance-seo`,
    title: `Performance and SEO ${DEMO_MARK}`,
    category: 'seo',
    shortDescription: 'Sample service: practical improvements to page performance and search readiness.',
    fullDescription: 'Sample content showing a database-backed service detail page. Replace it with your own service information.',
    deliverables: ['Technical SEO checks', 'Performance review', 'Metadata and crawlability recommendations'],
    displayOrder: 930,
  },
  {
    slug: `${DEMO_SLUG_PREFIX}component-libraries`,
    title: `Component libraries ${DEMO_MARK}`,
    category: 'web-development',
    shortDescription: 'Sample service: reusable interface components and consistent design patterns.',
    fullDescription: 'Sample content showing a database-backed service detail page. Replace it with your own service information.',
    deliverables: ['Reusable UI components', 'Shared style patterns', 'Usage documentation'],
    displayOrder: 940,
  },
  {
    slug: `${DEMO_SLUG_PREFIX}ai-integration`,
    title: `AI integration ${DEMO_MARK}`,
    category: 'web-development',
    shortDescription: 'Sample service: practical AI-assisted features integrated into application workflows.',
    fullDescription: 'Sample content showing a database-backed service detail page. Replace it with your own service information.',
    deliverables: ['Use-case planning', 'Validated API integration', 'User-facing workflow'],
    displayOrder: 950,
  },
];

export const demoProjects = [
  {
    slug: 'demo-secure-mern-dashboard',
    title: 'Secure MERN Admin Dashboard (sample)',
    shortDescription: 'Sample project: a role-protected admin dashboard with a REST API, JWT cookies and input validation.',
    fullDescription: '<p>This is <strong>sample content</strong> that shows how a project page looks. Replace it with a real project from the Admin Dashboard.</p>',
    category: 'Full-Stack Development',
    projectStatus: 'completed',
    technologies: ['React', 'Node.js', 'MongoDB', 'Docker'],
    features: ['Role-based access control', 'Validated REST API', 'Rate limiting and secure headers', 'Dockerised deployment'],
    problemStatement: 'Sample: small teams need an admin area that is quick to build but safe by default.',
    solutions: 'Sample: a layered Express API (routes, controllers, services, validators) behind an HttpOnly-cookie session.',
    architecture: 'Sample: React SPA -> Express REST API -> MongoDB. Uploads go through type and size checks.',
    developmentProcess: 'Sample: schema design first, then API with tests, then the UI, then containerisation.',
    challenges: 'Sample: keeping CSRF protection working with cookie authentication across two origins.',
    lessonsLearned: 'Sample: validate on the server first; the UI is only a convenience.',
    githubUrl: 'https://github.com/SohagGaziKhan',
    isFeatured: true,
    status: 'published',
    displayOrder: 10,
  },
  {
    slug: 'demo-web-security-checklist',
    title: 'Web Security Testing Checklist (sample)',
    shortDescription: 'Sample project: an OWASP-oriented checklist and a small Python helper for authorised testing.',
    fullDescription: '<p>This is <strong>sample content</strong>. It never describes testing against systems you do not own or have written permission to test.</p>',
    category: 'Cybersecurity',
    projectStatus: 'in_progress',
    technologies: ['Python', 'Docker'],
    features: ['OWASP Top 10 mapped checklist', 'Report template', 'Scope and authorisation notes'],
    problemStatement: 'Sample: security reviews are inconsistent without a repeatable checklist.',
    solutions: 'Sample: a documented checklist plus a script that formats findings into a report.',
    status: 'published',
    displayOrder: 20,
  },
];

export const demoExperience = [
  {
    jobTitle: 'Full-Stack Developer', company: `Demo Company ${DEMO_MARK}`, employmentType: 'freelance', location: 'Remote',
    description: 'Sample entry showing how an experience timeline item looks. Replace with your real experience.',
    responsibilities: ['Sample: built REST APIs and React interfaces', 'Sample: deployed applications with Docker'],
    technologies: ['React', 'Node.js', 'MongoDB'], startDate: '2024-01-01', endDate: null, isCurrent: true, displayOrder: 10,
  },
  {
    jobTitle: 'Junior Web Developer', company: `Demo Studio ${DEMO_MARK}`, employmentType: 'internship', location: 'Dhaka, Bangladesh',
    description: 'Sample entry (an earlier role).',
    responsibilities: ['Sample: fixed UI bugs', 'Sample: wrote basic on-page SEO fixes'],
    technologies: ['HTML', 'CSS', 'JavaScript'], startDate: '2022-06-01', endDate: '2023-12-31', isCurrent: false, displayOrder: 20,
  },
];

export const demoEducation = [
  { institution: `Demo University ${DEMO_MARK}`, degree: 'B.Sc. in Computer Science (sample)', subject: 'Computer Science and Engineering', startYear: 2019, endYear: 2023, academicStatus: 'completed', location: 'Bangladesh', description: 'Sample entry. Replace with your real education.', displayOrder: 10 },
  { institution: `Demo College ${DEMO_MARK}`, degree: 'Higher Secondary (sample)', subject: 'Science', startYear: 2017, endYear: 2019, academicStatus: 'completed', location: 'Bangladesh', description: 'Sample entry.', displayOrder: 20 },
];

export const demoCertifications = [
  { name: `Sample Web Security Fundamentals ${DEMO_MARK}`, issuer: 'Demo Issuer', issueDate: '2025-03-01', credentialId: 'DEMO-0001', description: 'Not a real certificate. Shows how a certification card looks.', displayOrder: 10 },
  { name: `Sample Technical SEO Basics ${DEMO_MARK}`, issuer: 'Demo Issuer', issueDate: '2025-08-01', credentialId: 'DEMO-0002', description: 'Not a real certificate.', displayOrder: 20 },
];

export const demoCurrentWork = [
  { name: `Portfolio platform upgrade ${DEMO_MARK}`, description: 'Sample: improving this portfolio and its CMS.', status: 'in_progress', progress: 60, technologies: ['React', 'Node.js'], startDate: '2026-11-01', displayOrder: 10 },
  { name: `Security lab notes ${DEMO_MARK}`, description: 'Sample: writing up practice-lab exercises (own lab only).', status: 'researching', progress: null, technologies: ['Python', 'Kali Linux'], startDate: '2026-10-01', displayOrder: 20 },
];

export const demoSocialLinks = [
  { platform: 'website', label: 'Sample website (demo)', url: 'https://example.com/', username: 'example', displayOrder: 900 },
  { platform: 'other', label: 'Sample link (demo)', url: 'https://example.org/', username: 'example', displayOrder: 910 },
];

export const demoBlogs = [
  {
    slug: 'demo-hardening-an-express-api',
    title: 'Hardening an Express API: a starter checklist (sample)',
    subtitle: 'Sample article that demonstrates headings, code, a table and the table of contents.',
    shortDescription: 'Sample post: helmet, rate limiting, validation and safe error handling in a few steps.',
    tags: ['security', 'express', 'demo'], isFeatured: true,
    content: `<h2>Why harden an API?</h2>
<p>This is <strong>sample content</strong> so you can see the blog layout. Replace it from the Admin Dashboard.</p>
<h2>Basic protections</h2>
<h3>Security headers</h3>
<p>Use <code>helmet</code> to set sensible defaults.</p>
<pre><code class="language-js">import helmet from 'helmet';
app.use(helmet()); // sets common security headers
app.use(express.json({ limit: '1mb' }));</code></pre>
<h3>Rate limiting</h3>
<p>Limit sign-in and contact endpoints more strictly than the rest.</p>
<h2>Summary</h2>
<table><thead><tr><th>Control</th><th>Purpose</th></tr></thead><tbody><tr><td>Validation</td><td>Reject bad input early</td></tr><tr><td>Rate limiting</td><td>Slow down abuse</td></tr></tbody></table>
<blockquote>Validate on the server; the browser is only a convenience.</blockquote>`,
  },
  {
    slug: 'demo-technical-seo-for-react-apps',
    title: 'Technical SEO for React single-page apps (sample)',
    subtitle: 'Sample article about metadata, sitemaps and pre-rendering.',
    shortDescription: 'Sample post: what client-rendered pages mean for search engines and how to handle it.',
    tags: ['seo', 'react', 'demo'], isFeatured: false,
    content: `<h2>The problem</h2>
<p>This is <strong>sample content</strong>. Crawlers that do not run JavaScript only see the HTML shell.</p>
<h2>What helps</h2>
<ul><li>Unique titles and descriptions per route</li><li>A sitemap and robots.txt</li><li>Pre-rendering public routes at build time</li></ul>
<h3>Canonical URLs</h3>
<p>Each page should declare one canonical address.</p>
<h2>Next steps</h2>
<ol><li>Pre-render the public routes</li><li>Submit the sitemap</li></ol>`,
  },
];
