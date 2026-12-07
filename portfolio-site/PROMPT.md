# MASTER DEVELOPMENT PROMPT
# SOHAG GAZI KHAN — PREMIUM 3D FULL-STACK PERSONAL PORTFOLIO

**Project Type:** Existing Project Upgrade & Full-Stack Development  
**Frontend:** React + Vite  
**Primary Identity:** Full-Stack Web Developer  
**Secondary Identity:** Cybersecurity Engineer / Penetration Tester  
**Third Identity:** SEO Specialist  
**Design Direction:** Preserve Existing Design System + Premium 3D Interactive Experience  
**Development Approach:** Audit → Architecture → Upgrade → Integration → Testing → Deployment

---

# CURRENT PROJECT BASELINE — KEEP THIS IN SYNC

This prompt is the authoritative working brief for the existing repository. It describes an upgrade of the codebase in this folder; do not create a replacement project.

## Verified architecture

- Frontend: React 18 + Vite + Tailwind CSS, with an in-repository History API router.
- Frontend entry point: `portfolio-site/src/App.jsx`.
- Backend: Node.js 20.11+ + Express + Mongoose REST API under `server/`.
- Database: MongoDB with existing models for profile, education, services, skills, projects, blogs, social links, contact messages, theme, layout, media, and admin sessions.
- Authentication: private Super Admin login with server-side sessions, HttpOnly cookies, CSRF protection, rate limiting, and backend authorization. There is no public registration.
- Admin routes: `/owner-login` and `/admin/login` lead to the private login; public navigation must never expose a Dashboard link.
- Public routes include Home, About, Services, Skills, Experience, Projects, Blog, Blog details, Contact, and service/project details.
- Public content is API-backed; unpublished/draft records must never be returned by public endpoints.
- Existing custom admin data, database records, API contracts, and uploaded media are preserved unless a migration is explicitly required and backward compatible.

## Current public homepage contract

The homepage section order is:

1. Navbar.
2. Interactive 3D Hero.
3. Services — exactly 3 featured cards.
4. Skills — exactly 3 grouped cards: Cybersecurity, Development, and DevOps & SEO.
5. GitHub Activity.
6. Latest Blog — exactly 3 published cards.
7. Contact.
8. Footer.

The layout remains CMS-controlled for visibility, but the public Home page must not reintroduce the removed legacy sections between these required sections. All displayed values must come from the API or verified owner content.

## Current visual and theme contract

- Default visual direction: premium dark charcoal technology aesthetic with electric-blue accents, restrained gradients, readable typography, and responsive cards.
- Theme values are centralized in the backend theme defaults and frontend CSS variables.
- Light and dark palettes are supported. The visitor can toggle modes and the choice is persisted in browser local storage.
- Existing owner-customized database theme values are not overwritten automatically; only a deliberate Admin theme update or restore-default action changes them.
- Respect `prefers-reduced-motion`; keep 3D lazy-loaded, GPU-conscious, and provide a lightweight fallback.

## Current content truth

Use only facts explicitly supplied by the owner or stored in the project. The verified identity is **Sohag Gazi Khan**, positioned as Full-Stack Web Developer, Cybersecurity Engineer, and SEO Specialist, with the statement “Securing the Web. Building the Future.” Do not invent employers, clients, certifications, achievements, statistics, testimonials, URLs, education details, proficiency percentages, or security credentials. The supplied education facts are BSc in Computer Science & Engineering (ongoing, expected 2027), HSC (2021, Institute of Science, Trade & Technology), and SSC (2019); do not invent an SSC institution.

## Validation and reporting rule

Before claiming completion, inspect changed files and report what is verified, what requires MongoDB/environment configuration, and what could not be run. A build/test failure caused by local tooling (for example, an unavailable Node/ICU runtime) must be reported honestly rather than hidden.

When this prompt conflicts with an existing working API contract or owner-managed data, preserve the working contract and document the compatibility decision.

---

---

# 1. YOUR ROLE

Act as a Senior Full-Stack Software Architect, Senior React Developer, 3D Web Developer, UI/UX Engineer, Backend Engineer, Cybersecurity Engineer, and DevOps Engineer.

Your task is to upgrade my existing personal portfolio project into a premium, modern, highly interactive, 3D-powered, full-stack professional portfolio website.

This is an EXISTING PROJECT.

The frontend is already built using React + Vite.

**Your first responsibility is to inspect and understand the existing project. Do not immediately rewrite, replace, or redesign it.**

You must preserve existing working functionality and improve the project without unnecessarily breaking its architecture.

The final website must create a strong professional impression for:

- International recruiters.
- Software engineering companies.
- Cybersecurity companies.
- Startup founders.
- Technical hiring managers.
- Freelance clients.
- Development agencies.

The overall impression should communicate:

"This is the professional we are looking for."

# 2. CRITICAL EXISTING PROJECT PRESERVATION RULES

These rules are mandatory.

## 2.1 Preserve the Existing Design

Inspect the current website before making changes.

Preserve:

- Existing background colors.
- Existing text colors.
- Existing primary and secondary colors.
- Existing color palette.
- Existing visual identity.
- Existing typography wherever appropriate.
- Existing layout conventions.
- Existing design language.
- Existing responsive behavior where it is already working.

Do not arbitrarily change a customized owner theme. The repository's current default palette is dark charcoal with electric-blue accents; preserve that centralized token system and allow Admin theme overrides.

DO NOT replace the existing design with a generic dark developer template.

DO NOT introduce gradients, excessive glassmorphism, unnecessary 3D effects, or decorative elements that conflict with the existing design.

The goal is to upgrade the existing design into a premium experience, not to destroy and rebuild its identity.

## 2.2 Existing Code Preservation

Before modifying code:

1. Inspect the entire project structure.
2. Identify the current routing system.
3. Identify all existing components and pages.
4. Inspect existing stylesheets and theme variables.
5. Inspect installed dependencies.
6. Identify existing APIs and backend connections.
7. Identify existing authentication functionality.
8. Identify existing database models.
9. Identify existing Admin Dashboard functionality.
10. Identify incomplete, duplicated, broken, or unused code.

Never delete working functionality without a clear technical reason.

Do not replace existing libraries just because another library is more popular.

Reuse existing components when they are suitable.

Do not create duplicate implementations of features that already exist.

# 3. PROFESSIONAL IDENTITY

My professional name is:

**Sohag Gazi Khan**

My portfolio must communicate three professional areas.

## 3.1 Primary Identity: Full-Stack Web Developer

Focus on:

- MERN Stack Development.
- React.js.
- Node.js.
- Express.js.
- MongoDB.
- REST API Development.
- Full-Stack Application Architecture.
- Database Design.
- Authentication and Authorization.
- Responsive Web Development.
- Application Deployment.
- Docker.
- DevOps and Deployment Workflows.
- Server Management.
- CI/CD fundamentals.

DevOps is part of my Full-Stack and Engineering expertise, not a separate fourth professional identity.

## 3.2 Secondary Identity: Cybersecurity Engineer

Focus on:

- Penetration Testing.
- Ethical Hacking.
- Vulnerability Assessment.
- Web Application Security.
- Network Security.
- Linux.
- Kali Linux.
- Security Testing.
- OWASP Top 10.
- Security Research.
- Reconnaissance.
- Security Automation.
- Python-based Security Tools.

Do not claim certifications, employment, professional achievements, or security testing experience that has not been provided.

## 3.3 Third Identity: SEO Specialist

Focus on:

- Technical SEO.
- On-Page SEO.
- Keyword Research.
- Website Auditing.
- Search Engine Optimization.
- Website Performance.
- Search Visibility.
- SEO Strategy.

## 3.4 Excluded Professional Identity

Do not present me as:

- Video Editor.
- Video Editing Specialist.
- Motion Video Editor.
- Video Production Specialist.

Remove video-editing-related professional positioning, service listings, skill labels, and portfolio categories from the website.

Do not delete actual external social media accounts, posts, or existing user data. Only remove the video-editing professional identity from this portfolio.

# 4. WEBSITE INFORMATION ARCHITECTURE

Build a complete personal portfolio with the following navigation structure.

## Main Navbar

1. Home
2. About
3. Services
4. Skills
5. Experience
6. Blog
7. Contact

Requirements:

- Fully responsive navigation.
- Smooth scrolling where appropriate.
- Active section indication.
- Mobile-friendly navigation.
- Sticky or intelligently positioned navigation.
- Smooth navigation transitions.
- Consistent existing design language.

Do not add a public Dashboard or owner-login link to the main navbar. Contact CTAs may navigate to the Contact page.

# 5. HOMEPAGE — COMPLETE SECTION STRUCTURE

The homepage should provide a comprehensive overview of my professional identity.

## Section 1: Interactive 3D Hero Section

This is the most important visual section.

Create a premium 3D hero experience that immediately communicates software engineering and cybersecurity expertise.

### Hero Content

Include:

- My professional name: Sohag Gazi Khan.
- A compelling professional introduction.
- Three professional identities.
- A short professional description.
- View My Projects CTA.
- Explore My Work CTA.
- Download Resume CTA, when a resume has been uploaded.
- Social media links.

The three professional identities should be displayed elegantly, potentially through an animated text rotation or interactive identity presentation.

Do not make the text difficult to read.

### 3D Hero Environment

Create a custom 3D developer workspace combining:

**Developer Workspace**
- 3D computer workstation.
- Multiple computer monitors.
- Floating code editor interfaces.
- Programming-related visual elements.
- Server or development environment.
- Floating technical objects.

**Cybersecurity Environment**
- 3D digital security shield.
- Network connections.
- Server infrastructure.
- Digital network visualization.
- Security-inspired objects.

**Abstract Technology Elements**
- Floating geometric objects.
- Particles.
- Interactive 3D elements.
- Subtle lighting and shadows.
- Depth and spatial movement.

These elements should work together as one coherent 3D scene, not as unrelated decorative objects.

### 3D Interaction

Implement:

- Mouse-responsive 3D movement.
- Subtle parallax effects.
- Object rotation.
- Controlled camera movement.
- Scroll-triggered scene transitions where appropriate.
- Interactive hover effects where meaningful.
- Responsive camera positioning.

The 3D scene must not interfere with text readability or CTA functionality.

### Recommended Technology

Use React-compatible libraries:

- Three.js.
- React Three Fiber.
- @react-three/drei.
- Framer Motion.

Install only the dependencies that are genuinely required.

Do not use a prebuilt 3D template as the entire portfolio.

Create a customized experience that matches my existing design.

## Section 2: Professional Introduction

Introduce me as a software developer with expertise across full-stack engineering, cybersecurity, and SEO.

Include:

- Professional introduction.
- Technical interests.
- Engineering approach.
- Current focus.
- Professional goals.

Keep the content editable through the Admin Dashboard.

## Section 3: About Me

Create an attractive About Me section.

Include:

- Profile image.
- Professional biography.
- Career interests.
- Technical background.
- Development philosophy.
- Professional goals.
- Location.
- Email.
- WhatsApp contact.
- Resume download.

Do not invent personal information.

All personal information must be editable.

## Section 4: Experience

Create a professional timeline.

Each experience entry should support:

- Job title.
- Company name.
- Employment type.
- Start date.
- End date.
- Currently working status.
- Description.
- Responsibilities.
- Technologies used.
- Location.
- Optional company logo.

Display experience chronologically.

Do not calculate or display fabricated experience years.

## Section 5: Skills & Technical Expertise

Organize technical skills into meaningful categories.

Suggested categories:

**Full-Stack Development**
- React.
- JavaScript.
- Node.js.
- Express.js.
- MongoDB.
- REST APIs.
- HTML.
- CSS.
- Tailwind CSS.

**DevOps & Infrastructure**
- Linux.
- Docker.
- Git.
- GitHub.
- CI/CD.
- Server Management.
- Deployment.
- Networking Fundamentals.

**Cybersecurity**
- Penetration Testing.
- OWASP.
- Kali Linux.
- Python.
- Reconnaissance.
- Vulnerability Assessment.
- Web Application Security.

**SEO**
- Technical SEO.
- On-Page SEO.
- Keyword Research.
- Website Auditing.

Skills must be dynamically managed.

Do not automatically assign percentage-based proficiency levels without verified information.

## Section 6: Featured Projects

Display selected projects in premium project cards.

Each card should support:

- Project thumbnail.
- Project title.
- Short description.
- Project category.
- Technologies used.
- Project status.
- GitHub URL.
- Live demo URL.
- Project details URL.

Use attractive hover interactions and subtle animations.

Include category filtering:

- All Projects.
- Full-Stack Development.
- Cybersecurity.
- DevOps.
- SEO Tools.

Only show categories containing actual projects.

## Section 7: Project Details Page

Create a separate dynamic project details page.

Suggested route:

/projects/:slug

Each project should support:

- Project title.
- Cover image.
- Project gallery.
- Overview.
- Problem statement.
- Solution.
- Features.
- Technologies.
- Architecture.
- Development process.
- Challenges.
- Lessons learned.
- GitHub repository.
- Live demo.
- Related projects.

Support multiple images per project.

Create an attractive technical presentation layout.

## Section 8: Currently Working On

Create a section showing my ongoing projects and professional activities.

Each entry should support:

- Project name.
- Description.
- Current status.
- Progress information, if provided.
- Technologies.
- Start date.
- Related project URL.
- Optional thumbnail.

Possible statuses:

- Planning.
- In Progress.
- Researching.
- Testing.
- Completed.
- On Hold.

All information must be editable.

## Section 9: GitHub Activity

Integrate my GitHub profile dynamically.

Include:

- GitHub profile link.
- Public repositories.
- Contribution activity.
- Recent public repositories.
- Repository descriptions.
- Programming languages where available.
- Repository links.

Use GitHub's public APIs where appropriate.

Do not expose personal access tokens in frontend code.

If GitHub API access is unavailable, display a graceful fallback with my GitHub profile link.

Do not fabricate contribution statistics.

## Section 10: Education & Academic Background

Create an education timeline.

Each entry should support:

- Institution.
- Degree.
- Department.
- Start year.
- End year.
- Current status.
- Description.
- Location.
- Optional institution logo.

The data will be entered by me through the Admin Dashboard.

Do not invent educational qualifications.

## Section 11: Certifications & Achievements

Support:

- Certification title.
- Issuing organization.
- Issue date.
- Credential URL.
- Credential ID.
- Certificate image.
- Description.

Only display verified records.

## Section 12: What I Can Do

Create a professional services/expertise section.

Possible categories:

- Full-Stack Web Development.
- Web Application Development.
- API Development.
- Database Design.
- Application Deployment.
- DevOps Support.
- Website Security Assessment.
- Penetration Testing.
- Technical SEO.

Do not include video editing services.

Avoid promising unauthorized security testing. Make it clear that penetration testing is performed only with appropriate authorization.

## Section 13: Latest Blog Posts

Display recent published blog posts.

Each card should include:

- Cover image.
- Title.
- Short description.
- Author.
- Publish date.
- Reading time.
- Category.
- Read More link.

Show only published posts.

## Section 14: Social Media

Create a professional social media section.

Support dynamic social profile links:

- GitHub.
- LinkedIn.
- Facebook.
- Instagram.
- YouTube.
- X / Twitter.
- Other platforms added later.

Each profile should support:

- Platform name.
- Profile URL.
- Icon.
- Username.
- Display order.
- Visibility status.

Do not hardcode social media URLs.

## Section 15: Contact

Create a professional contact section.

Include:

- Email address.
- WhatsApp number.
- WhatsApp contact link.
- Location.
- Contact form.
- Professional availability status.
- Contact / collaboration CTA.

Contact form fields:

- Name.
- Email.
- Subject.
- Message.

Requirements:

- Backend validation.
- Spam protection.
- Rate limiting.
- Success and error feedback.
- Secure input handling.

Do not expose email credentials or API secrets in frontend code.

## Section 16: Footer

Include:

- Professional name.
- Short professional introduction.
- Navigation links.
- Social links.
- Email.
- WhatsApp.
- Copyright year.
- Back to top.
- Optional resume link.

All content must be manageable through the Admin Dashboard.

# 6. BLOG SYSTEM

Create a complete Blog Listing Page and Blog Details Page.

The blog must be manageable from the Admin Dashboard.

## 6.1 Blog Listing Page

Route:

/blog

Include:

- Blog hero/header.
- Featured blog.
- Latest posts.
- Category filtering.
- Search.
- Pagination or load more.
- Cover images.
- Author information.
- Publish dates.
- Reading time.
- Blog descriptions.

Only published blogs should appear publicly.

## 6.2 Blog Details Page

Route:

/blog/:slug

This page is a high-priority component.

### Article Header

Include:

- Blog title.
- Subtitle or introduction.
- Cover image.
- Author profile image.
- Author name.
- Publish date.
- Updated date.
- Reading time.
- Category.
- Optional tags.

### Article Content

Support a rich content layout with:

- Headings.
- Paragraphs.
- Bold and italic text.
- Ordered lists.
- Unordered lists.
- Blockquotes.
- Links.
- Tables.
- Code blocks.
- Syntax highlighting.
- Inline images.
- Image captions.
- Embedded content where safe.

### Multiple Images

Every blog must support:

- One primary cover image.
- At least 2–3 additional images where the author chooses to add them.
- Multiple inline images inside the article.
- Image captions.
- Image alt text.
- Responsive image sizing.

Do not force authors to add three images if they do not need them.

The Admin Dashboard must allow multiple images to be uploaded and positioned throughout the article.

### Table of Contents

Generate a Table of Contents from article headings.

Requirements:

- Nested heading support.
- Anchor navigation.
- Active section indication.
- Smooth scrolling.
- Sticky sidebar on suitable desktop layouts.
- Mobile-friendly collapsible TOC.

### Article Footer

Include:

- Author bio.
- Related articles.
- Previous/next article navigation.
- Social sharing.
- Back to blog.

### Blog Design

Prioritize:

- Excellent readability.
- Professional typography.
- Appropriate line height.
- Comfortable content width.
- Consistent heading hierarchy.
- Beautiful code presentation.
- Well-spaced images.
- Responsive article layout.

The blog should feel like a professional technical publication, not a basic text page.

# 7. FRONTEND TECHNOLOGY & ARCHITECTURE

The existing frontend uses React + Vite.

Preserve this architecture unless the audit identifies a compelling technical reason to change it.

Recommended technologies:

- React.
- Vite.
- React Router DOM, if already used or appropriate.
- Tailwind CSS, if compatible with the existing project.
- Existing CSS architecture.
- Framer Motion.
- Three.js.
- React Three Fiber.
- @react-three/drei.
- React Icons or the existing icon library.
- Axios or the existing API client.

Do not migrate to Next.js unnecessarily.

Do not rewrite the entire frontend just to introduce a different framework.

## Component Architecture

Build reusable components.

Suggested organization:

src/
  assets/
  components/
    common/
    layout/
    navigation/
    hero/
    3d/
    about/
    experience/
    skills/
    projects/
    blog/
    contact/
    social/
    animations/
  pages/
    Home/
    About/
    Projects/
    ProjectDetails/
    Blog/
    BlogDetails/
    Contact/
    NotFound/
  hooks/
  services/
  context/
  config/
  utils/
  styles/
  router/

Adapt this structure to the existing project instead of blindly replacing its current structure.

## Centralized Content & Configuration

Avoid hardcoding website content inside UI components.

Use:

- Backend-managed dynamic content.
- Centralized configuration.
- Reusable data services.
- Shared theme variables.
- Reusable components.

The existing color system must remain the source of truth for the design.

Do not scatter arbitrary color values throughout components.

# 8. BACKEND DEVELOPMENT

First inspect whether a backend already exists.

If a suitable backend exists, preserve and extend it.

If no backend exists, implement a backend compatible with the existing frontend.

Preferred backend:

- Node.js.
- Express.js.
- MongoDB.
- Mongoose.
- REST API.

Do not introduce a second database or unnecessary services.

## Suggested Backend Architecture

server/
  config/
  controllers/
  middleware/
  models/
  routes/
  services/
  utils/
  validators/
  uploads/
  tests/

Adapt to existing conventions.

## Required Backend Modules

1. Authentication.
2. Admin management.
3. Profile management.
4. Website settings.
5. About management.
6. Experience management.
7. Education management.
8. Skills management.
9. Projects management.
10. Project categories.
11. Blog management.
12. Blog categories.
13. Blog image management.
14. Certifications.
15. Social links.
16. Contact information.
17. Contact messages.
18. Resume management.
19. GitHub integration settings.
20. Homepage section visibility and ordering.

Implement only features relevant to a personal portfolio.

Do not build unnecessary CRM, SaaS subscription, billing, customer management, or multi-tenant functionality.

# 9. DATABASE DESIGN

Inspect existing database models before creating new ones.

Reuse suitable existing models.

Suggested collections:

- AdminUsers
- Profiles
- SiteSettings
- Experiences
- Educations
- Skills
- Projects
- ProjectCategories
- Blogs
- BlogCategories
- Certifications
- SocialLinks
- ContactMessages
- ResumeFiles
- HomepageSections

Each model should have suitable:

- Validation.
- Timestamps.
- Indexes.
- Slugs where appropriate.
- Status fields.
- Ordering fields where required.

Use references or embedded documents based on the actual data relationships.

Avoid unnecessary database duplication.

Ensure blog and project slugs are unique.

# 10. SUPER ADMIN DASHBOARD

Create a functional, protected Super Admin Dashboard.

This is a basic portfolio CMS, not a full CRM.

The dashboard must allow me to manage my entire professional portfolio without editing source code.

## Dashboard Overview

Display:

- Total projects.
- Published projects.
- Draft projects.
- Total blog posts.
- Published blog posts.
- Draft blog posts.
- Total contact messages.
- Recent activity where supported.

Do not display fake statistics.

## Dashboard Modules

### A. Profile Management

Manage:

- Name.
- Profile image.
- Professional title.
- Short biography.
- Full biography.
- Location.
- Email.
- WhatsApp.
- Resume.
- Availability status.

### B. Homepage Management

Manage:

- Hero title.
- Hero subtitle.
- Professional identities.
- Hero CTA labels and links.
- Profile information.
- Section visibility.
- Section ordering.
- Featured projects.
- Featured blogs.

### C. Project Management

Full CRUD:

- Create.
- Read.
- Update.
- Delete.
- Publish.
- Unpublish.
- Upload cover image.
- Upload multiple gallery images.
- Manage technologies.
- Add GitHub URL.
- Add live demo URL.
- Manage project status.
- Manage categories.
- Edit project slug.

### D. Experience Management

Full CRUD.

### E. Education Management

Full CRUD.

### F. Skills Management

Full CRUD.

Allow category creation, skill ordering, and visibility management.

### G. Blog Management

Full CRUD.

Include:

- Rich text editor.
- Draft and published status.
- Blog title.
- Slug.
- Excerpt.
- Cover image.
- Multiple additional images.
- Inline image insertion.
- Image captions and alt text.
- Author information.
- Category.
- Tags.
- Publish date.
- Updated date.
- Reading time.
- Table of Contents generation.
- Preview functionality.

The editor must support code blocks and formatted technical content.

### H. Social Media Management

Manage all social profiles dynamically.

### I. Contact Management

View contact form submissions.

Support:

- Read.
- Mark as read.
- Archive.
- Delete.

### J. Website Settings

Manage:

- Website title.
- Logo where applicable.
- Favicon.
- Contact information.
- Social links.
- Existing theme settings.
- SEO defaults.
- Homepage section visibility.

**IMPORTANT:** Theme settings must not introduce an unauthorized replacement color palette. Preserve the existing design colors.

### K. 3D Hero Configuration

Where practical, allow configuration of:

- 3D scene visibility.
- Animation intensity.
- Camera movement intensity.
- Particle visibility.
- Scene selection.
- Motion preference.

Do not make every 3D object manually editable from the CMS. Keep the configuration manageable and stable.

# 11. AUTHENTICATION & SECURITY

The Admin Dashboard must be protected.

Implement:

- Secure authentication.
- Password hashing using bcrypt or an appropriate secure alternative.
- Secure HTTP-only cookies where compatible.
- Appropriate session/token expiration.
- Authentication middleware.
- Role-based access where required.
- Input validation.
- Rate limiting.
- Secure error handling.
- CORS configuration.
- Secure HTTP headers.
- Protection against NoSQL injection.
- XSS prevention.
- CSRF protection where cookie-based authentication requires it.
- Safe file uploads.
- Upload size limits.
- MIME type validation.
- Environment variable protection.

Never hardcode:

- Database credentials.
- JWT secrets.
- Admin passwords.
- API keys.
- SMTP credentials.

Create an initial admin setup process that does not expose default credentials publicly.

Never expose admin APIs to unauthorized visitors.

Do not store authentication tokens in insecure browser storage if a safer architecture is available.

# 12. IMAGE & FILE MANAGEMENT

Support image and document uploads.

Required:

- Profile images.
- Project covers.
- Project galleries.
- Blog covers.
- Blog inline images.
- Certificate images.
- Resume PDF.

Requirements:

- Image format validation.
- File size validation.
- Unique filenames.
- Safe storage.
- Responsive image rendering.
- Appropriate image compression.
- Alt text.
- Fallback images.

Inspect the existing upload/storage system before implementing another one.

Do not assume that cloud storage is available or configure paid infrastructure without approval.

# 13. ANIMATION SYSTEM

The entire website should feel interactive and polished.

Use Framer Motion for UI animation and React Three Fiber for 3D.

Required animation patterns:

- Section reveal on scroll.
- Fade-in.
- Slide-in.
- Staggered child animation.
- Text reveal.
- Card hover interactions.
- Image reveal.
- Smooth page transitions.
- Navigation interactions.
- Timeline animations.
- Button interactions.
- Subtle background motion.
- 3D object interactions.

Animation rules:

1. Avoid excessive animation.
2. Keep text readable.
3. Avoid unnecessary movement.
4. Avoid animation that delays access to content.
5. Respect prefers-reduced-motion.
6. Avoid scroll-jacking.
7. Ensure mobile performance.
8. Avoid animation conflicts with navigation.
9. Maintain accessibility.

Use a consistent animation system with reusable variants and timing.

# 14. RESPONSIVE DESIGN

The website must work properly on:

- Large desktop screens.
- Standard desktop screens.
- Laptops.
- Tablets.
- Mobile phones.

Check:

- Navbar.
- Hero layout.
- 3D scene.
- Typography.
- Project grids.
- Blog layouts.
- Blog TOC.
- Contact forms.
- Footer.
- Admin Dashboard.

On mobile:

- Optimize 3D rendering.
- Reduce unnecessary particle counts.
- Adjust camera and scene dimensions.
- Avoid oversized graphics.
- Maintain readable typography.
- Keep navigation accessible.
- Prevent horizontal overflow.

Do not simply shrink the desktop layout.

Create proper responsive layouts.

# 15. SEO & SEARCH VISIBILITY

Implement essential technical SEO now.

Advanced SEO tooling and advanced SEO dashboard features can be introduced in a later development phase.

Required now:

- Unique page titles.
- Meta descriptions.
- Canonical URLs.
- Open Graph metadata.
- Twitter/X card metadata.
- Semantic HTML.
- Proper heading hierarchy.
- Descriptive image alt text.
- Clean URL structure.
- Sitemap.
- robots.txt.
- Appropriate index/noindex settings.
- Structured data where appropriate.
- Blog metadata.
- Project metadata.

For the React + Vite application, implement metadata handling in a way that works with the existing rendering architecture.

Evaluate the limitations of client-rendered pages for search engines and recommend an appropriate solution without automatically migrating the project to Next.js.

# 16. PERFORMANCE OPTIMIZATION

Performance is mandatory.

Optimize:

- Initial JavaScript bundle.
- Code splitting.
- Lazy loading.
- Route-level loading.
- 3D scene loading.
- Image loading.
- Image dimensions.
- Font loading.
- API requests.
- Component rendering.
- Animation workload.

For 3D:

- Use optimized models.
- Compress textures where appropriate.
- Avoid unnecessary geometry.
- Limit draw calls.
- Avoid excessive lights.
- Use Suspense and loading fallbacks.
- Dispose of resources correctly.
- Pause or reduce rendering when the scene is not visible where practical.

Use performance measurements rather than making unsupported performance claims.

Target strong Core Web Vitals and mobile performance.

# 17. ACCESSIBILITY

Implement:

- Semantic HTML.
- Keyboard navigation.
- Accessible forms.
- Visible focus states.
- Appropriate ARIA attributes.
- Sufficient contrast using the existing palette.
- Accessible navigation.
- Reduced motion support.
- Descriptive link labels.
- Image alternative text.

The 3D experience must never be the only way to access important information.

# 18. CONTACT FORM & EMAIL

Create a working backend-powered contact form.

Requirements:

- Client-side validation.
- Server-side validation.
- Rate limiting.
- Spam protection.
- Message storage.
- Optional email notifications.
- Success/error states.

Email notification must only be enabled when valid SMTP configuration is supplied.

Do not expose email credentials in the frontend.

WhatsApp contact links should be generated using the actual number configured by the admin.

# 19. API DESIGN

Create clean, predictable REST API endpoints.

Suggested endpoint structure:

/api/auth
/api/profile
/api/settings
/api/experiences
/api/educations
/api/skills
/api/projects
/api/project-categories
/api/blogs
/api/blog-categories
/api/certifications
/api/social-links
/api/contact
/api/resume
/api/github

Separate public endpoints from protected administrative endpoints.

Use consistent response structures.

Implement appropriate HTTP status codes.

Use pagination for large collections.

Validate all incoming data.

Never trust frontend validation alone.

# 20. TESTING & QUALITY ASSURANCE

Do not consider the project complete just because the pages render.

Perform functional testing.

## Frontend Testing

Check:

- All routes.
- Navbar navigation.
- Hero CTAs.
- 3D scene loading.
- Responsive layouts.
- Animation behavior.
- Project filtering.
- Project details.
- Blog listing.
- Blog details.
- Table of Contents.
- Contact form.
- Social links.
- Resume download.
- Empty states.
- Error states.

## Backend Testing

Check:

- Authentication.
- Authorization.
- CRUD operations.
- Validation.
- Database connectivity.
- File uploads.
- Contact submissions.
- Rate limiting.
- Protected endpoints.
- Invalid requests.

## Security Testing

Check:

- Unauthorized admin access.
- Authentication bypass.
- XSS.
- NoSQL injection.
- File upload validation.
- Sensitive information exposure.
- CORS configuration.
- Cookie security.
- API authorization.

Only perform security tests against systems and environments that I own or am authorized to test.

## Final Quality Checks

- No broken routes.
- No missing images.
- No console errors.
- No major React warnings.
- No broken API requests.
- No horizontal overflow.
- No broken mobile layouts.
- No fabricated content.
- No exposed secrets.
- No dead buttons.
- No unfinished placeholder sections presented as completed features.

# 21. DEVELOPMENT WORKFLOW — FOLLOW THESE PHASES

Do not implement everything blindly in one step.

Work through the following phases.

## PHASE 1 — EXISTING PROJECT AUDIT

Inspect the repository.

Produce:

1. Existing folder structure.
2. Frontend architecture.
3. Backend architecture, if present.
4. Database architecture, if present.
5. Existing Admin Dashboard functionality.
6. Existing routes.
7. Existing design system.
8. Existing colors and typography.
9. Existing dependencies.
10. Existing broken or incomplete features.
11. Missing functionality.
12. Technical risks.
13. Recommended upgrade plan.

At the end, provide a clear audit report.

Do not modify the existing project until the audit is complete.

## PHASE 2 — ARCHITECTURE & IMPLEMENTATION PLAN

Prepare:

- Final application architecture.
- Component hierarchy.
- Routing structure.
- Backend module structure.
- Database schema plan.
- API endpoint plan.
- Authentication plan.
- 3D implementation plan.
- Animation plan.
- Admin Dashboard plan.
- Deployment plan.

Identify which existing components can be reused.

## PHASE 3 — FRONTEND UPGRADE

Implement:

- Navbar.
- Hero section.
- 3D developer workspace.
- Cybersecurity 3D elements.
- Professional identity presentation.
- About section.
- Experience section.
- Skills section.
- Project showcase.
- Project details.
- Education.
- Certifications.
- GitHub activity.
- Currently working on.
- Services.
- Blog listing.
- Blog details.
- Contact section.
- Footer.

Preserve existing colors and design.

## PHASE 4 — BACKEND & DATABASE

Implement or extend:

- Backend API.
- Database models.
- Authentication.
- Public endpoints.
- Admin endpoints.
- File management.
- Validation.
- Security middleware.

Integrate the frontend with the actual backend.

Do not use hardcoded mock data as a replacement for completed backend functionality.

Temporary development fixtures are acceptable only when clearly separated from production data.

## PHASE 5 — ADMIN DASHBOARD

Implement the portfolio CMS modules.

Ensure that the admin can update public website content without changing source code.

Verify that frontend changes reflect correctly after publishing or updating content.

## PHASE 6 — BLOG & PROJECT CONTENT SYSTEM

Complete:

- Rich text editor.
- Multiple image uploads.
- Article image placement.
- Table of Contents.
- Code highlighting.
- Project galleries.
- Project details.
- Draft and publish workflow.

## PHASE 7 — 3D & ANIMATION OPTIMIZATION

Optimize the 3D scene.

Check:

- Desktop rendering.
- Mobile rendering.
- Loading behavior.
- Memory usage.
- Interaction performance.
- Reduced motion.
- Fallback rendering.

## PHASE 8 — SECURITY & TESTING

Perform the quality assurance and security checks described above.

Fix identified issues.

## PHASE 9 — DEPLOYMENT PREPARATION

Prepare:

- Production build.
- Environment variable documentation.
- Backend deployment instructions.
- Database configuration.
- Frontend hosting instructions.
- Domain configuration.
- HTTPS configuration.
- Production CORS.
- Upload storage configuration.
- Admin initialization.
- Backup recommendations.
- Deployment checklist.

Do not claim that deployment has succeeded unless it has actually been performed and verified.

# 22. CODE QUALITY RULES

Follow these engineering standards:

- Clean and readable code.
- Reusable components.
- Consistent naming.
- Proper error handling.
- Maintainable architecture.
- Avoid unnecessary dependencies.
- Avoid duplicated components.
- Avoid giant components.
- Avoid unnecessary global state.
- Keep API logic separate from UI.
- Keep business logic separate from presentation.
- Use environment variables.
- Use proper loading states.
- Use proper error states.
- Use empty states.
- Keep code production-oriented.

Do not leave TODO comments as substitutes for required functionality.

Do not create fake buttons.

Do not create fake API integrations.

Do not use placeholder content as real professional achievements.

# 23. FINAL ACCEPTANCE CRITERIA

The project will be considered complete only when:

1. The existing design identity and owner-managed theme data have been preserved.
2. The centralized dark charcoal/electric-blue default and light-mode palette work correctly.
3. The website has a premium interactive 3D hero.
4. Developer workspace and cybersecurity visuals are integrated.
5. All three professional identities are represented correctly.
6. Video editing is absent from professional positioning.
7. The homepage contains Hero → exactly 3 Services → exactly 3 Skills groups → GitHub Activity → exactly 3 Latest Blog posts → Contact → Footer.
8. Project listing and details pages work.
9. Blog listing and details pages work.
10. Blog articles support multiple images.
11. Blog TOC works correctly.
12. GitHub information is integrated or has a graceful fallback.
13. Social links are dynamically manageable.
14. Contact information is editable.
15. Contact form works through the backend.
16. Education and experience are dynamically manageable.
17. The Super Admin Dashboard works.
18. Authentication and protected routes work.
19. Data is stored and retrieved from the database.
20. Responsive behavior is verified.
21. Animation performance is acceptable.
22. Security checks are completed.
23. Production build succeeds.
24. Deployment instructions are documented.

# 24. FINAL DELIVERY REPORT

At the end of development, provide:

1. Project audit summary.
2. Final folder structure.
3. Technologies used.
4. Existing functionality preserved.
5. New functionality implemented.
6. Database collections and relationships.
7. API endpoint documentation.
8. Admin Dashboard login/setup instructions.
9. Environment variable example file.
10. Local development instructions.
11. Production build instructions.
12. Deployment instructions.
13. Security implementation summary.
14. Testing results.
15. Known limitations.
16. Future improvement recommendations.

Clearly distinguish between:

- Completed.
- Partially completed.
- Not implemented.
- Requires external configuration.

Never report incomplete features as completed.

---

# FINAL INSTRUCTION

Your priority is to create a genuinely impressive professional portfolio for Sohag Gazi Khan.

Do not create a generic developer portfolio.

Do not destroy the existing design.

Do not overcomplicate the project with unnecessary CRM or SaaS features.

Do not fabricate professional information.

Focus on professional presentation, technical credibility, custom 3D experience, excellent typography, strong project storytelling, clean architecture, security, and performance.

**Most importantly:**

The first impression should communicate that I am a serious Full-Stack Web Developer with DevOps knowledge, Cybersecurity and Penetration Testing expertise, and SEO capabilities.

The 3D experience should be memorable, but the actual portfolio content, projects, skills, and engineering quality must remain the main reason someone wants to hire me.

Start with PHASE 1: EXISTING PROJECT AUDIT.

Inspect first. Plan second. Implement third. Test everything. Then prepare for production.

Do not skip phases or silently replace existing working functionality.

---

# PROMPT SYNCHRONIZATION LOG

Updated 2026-12-07 to reflect the current repository implementation and the supplied portfolio brief.

Synchronized items:

- Existing React/Vite + Express/Mongoose architecture and current route families.
- Private Super Admin authentication, CSRF/session behavior, and no-public-registration rule.
- Homepage order and exact three-card limits for Services and Latest Blog.
- Three grouped homepage skill cards.
- Services navigation and removal of public Dashboard/Hire Me navigation items.
- Dark charcoal/electric-blue defaults, light/dark toggle, and local preference persistence.
- Owner identity, slogan, verified education facts, and no-fabrication policy.
- Honest validation/reporting requirements, including local tooling failures.

Known implementation limits that must remain explicit in future reports: the frontend is client-rendered for public SEO, GitHub contribution heatmaps are unavailable through the current integration, the blog editor is toolbar/HTML-based rather than a full WYSIWYG editor, and production storage/SMTP/MongoDB require environment configuration.
