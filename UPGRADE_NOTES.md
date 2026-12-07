# Portfolio upgrade notes (Sohag Gazi Khan)

## Audit and prompt alignment (2026-12)

The existing project is already a full React/Vite + Express/Mongoose application; it was not recreated. The repository includes public pages, a database-backed content API, a private admin sign-in with backend-enforced session/CSRF checks, admin content management, media storage adapters, blog publishing, GitHub API proxy, SEO endpoints, and responsive UI. Existing data and custom admin-managed content/theme are retained. Remaining verified limitations are listed below; notably, contribution heatmaps and server-rendered SEO are not implemented.

This pass aligned the homepage and defaults with the supplied brief: its displayed sequence is Hero → Services → Skills → GitHub activity → Latest blog → Contact; homepage service cards and latest posts are capped at three, while skill items are grouped into three featured categories. The default navigation now includes Services and omits Projects (projects remain in the Experience/Projects pages), and the footer no longer exposes an admin sign-in link. `/owner-login` is an alias of the existing private admin login.

New/default theme palettes use a dark charcoal + electric-blue aesthetic. A public Light/Dark control persists the visitor's choice in local storage. Existing database theme settings are deliberately not overwritten: an already-seeded or customized theme remains in effect until changed in Admin > Colors & fonts (or restored to the new defaults).

The current machine could not run validation: `npm` initially was blocked by the sandbox; after approval, the Vite build exited before starting because the installed Node 20.8 binary requires a missing Homebrew `icu4c` 73 library. The backend suite has not been run for the same local Node runtime constraint.

Read this first. It separates what was **verified**, what was **written but not run**, and what **you must configure**.

## Demo (sample) data
`cd server && npm run seed:admin` (once), then `npm run seed:demo` adds sample records to the database for the public pages: 3 skills, 6 services, and 2 each of projects, experience, education, certifications, currently-working-on, social links and blog posts (+ a "Demo" blog category and the 5 common technologies if missing). Existing page designs stay unchanged; service cards and detail pages read their content from the database.
Every record is labelled "(sample data)" / `demo-` slug, has no images, and uses no real employer, school or certificate. Running it twice does not duplicate anything.
`npm run seed:demo:remove` deletes exactly those records and nothing else. Do this before going live.
The sample records were checked against the real Zod validators (all pass); the seeder itself has **not** been run against a database here.

## How to apply
1. Copy the contents of this archive over your project. Keep your own `server/.env`, `portfolio-site/.env` and `server/uploads/`.
2. `cd server && npm install && npm run seed:defaults && npm run seed:demo` (defaults persist the profile, theme and layout; demo content is added separately and can be removed).
3. `cd portfolio-site && npm install && npm run dev`.
4. **Rotate secrets.** The `.env` files were inside the zip you sent: change both JWT secrets and the admin password.

No new npm dependencies were added. Framer Motion, React Router and React Three Fiber were *not* installed (the build sandbox had no network); the equivalents are small in-repo modules (`router/`, `components/common/Reveal.jsx`, `components/hero/HeroScene.jsx` on plain Three.js, already a dependency).

## What changed
**Backend (`server/`)**
- New: `SocialLink`, `CurrentWork` models/CRUD; `GET /api/v1/github` (public GitHub API proxy, 10-min cache, optional server-side `GITHUB_TOKEN`, graceful `available:false`); `GET /api/v1/seo/sitemap.xml`.
- Profile: `whatsapp`, `showWhatsapp`, `githubUsername`, `identities`, `currentFocus`, `careerInterests`, `technicalBackground`, `developmentPhilosophy`, `professionalGoals`.
- Project: `problemStatement`, `developmentProcess`, `lessonsLearned`, `relatedProjects`, `projectStatus`. Blog: `subtitle`, `images[{url,alt,caption}]`. Experience: `technologies`, `companyLogo`. Education: `location`, `institutionLogo`. Certification: `description`.
- Site settings: `hero3d` (enabled / intensity / cameraMovement / particles / respectReducedMotion).
- Layout: new sections (intro, currentWork, github, services, social) in a better default order; layouts saved before the upgrade get the new sections appended automatically. Default navigation matches your spec.
- Seeder: name fixed to "Sohag Gazi Khan"; invented demo projects/experience, proficiency percentages and levels removed (old demo skills are only hidden, never deleted).
- Dashboard stats: total/published/draft projects and blogs, total/unread messages.

**Frontend (`portfolio-site/`)**
- Real URLs (`/blog/:slug`, `/projects/:slug`, `/admin/...`) using a small History-API router; old `#project/x` style links redirect.
- New navbar (active-section highlight, Hire Me), footer, 3D hero (workstation, 3 monitors, server rack, shield+lock, network, particles; colours read from your theme variables), rotating identities, all homepage sections, filterable projects, blog list (search, category, load more), blog details (TOC with scroll-spy, code highlighting, tables, image captions, author box, prev/next/related, sharing), project details extras, 404 page, error boundary, per-route SEO tags + JSON-LD, `robots.txt`.
- Every public route has a hero banner using the shared 3D scene; GitHub activity remains a homepage section. Update its account from Admin > Profile Settings > GitHub username.
- Admin: form-based CRUD for projects, experience, education, skills, certifications, current work, social links, services; messages inbox (read/archive/delete); blog editor with toolbar, image upload (cover + multiple, alt/caption, insert into body), sandboxed preview; profile form with all new fields and resume upload; 3D hero settings.
- Your colours, fonts, cards and buttons were not changed.
- Removed: the video-editing 3D props, and hardcoded demo copy (e.g. "6 ways to work together", generic FAQ on Home).

## Verification status
| Item | Status |
|---|---|
| All server files pass `node --check` | Verified |
| Frontend bundles (75 modules, all imports resolve) | Verified |
| Public pages, blog TOC/highlight, project filter, legacy redirects, 404, admin guard, admin pages, no console errors, no horizontal overflow at 375px | Verified in headless Chromium **against a mock API** with Three.js stubbed out |
| Backend runtime, MongoDB, uploads, auth, existing test suite | **Not run** (dependencies could not be installed) |
| Real 3D scene in a browser | **Not run**; reviewed by hand only. Fallback if WebGL fails is verified. |
| Tailwind (v3) compile, visual layout/design check, Lighthouse | **Not run** |
| Backend test updated: layout now has 15 sections | Edited, not run |

Run `npm test` in `server/` and `npm run build` in `portfolio-site/` first; fix anything they report.

## Needs your configuration
- `server/.env`: Mongo URI, JWT secrets, SMTP (optional emails), `CLIENT_URL`, optional `GITHUB_USERNAME`/`GITHUB_TOKEN`.
- Static hosting needs an SPA fallback (all paths → `index.html`); Vite dev/preview already do this.
- `public/robots.txt`: replace `YOUR-DOMAIN`; proxy `/sitemap.xml` to `<API>/api/v1/seo/sitemap.xml`.
- Enter your real data in the Admin Dashboard (bio, WhatsApp, experience, education, projects…). Empty sections stay hidden on the public site.

## Not implemented / known limits
- **SEO for client-rendered pages:** crawlers that don't run JS see only the shell. Recommended next step: build-time pre-rendering of the public routes (e.g. `vite-plugin-prerender`/Playwright script) rather than moving to Next.js.
- GitHub "contribution graph" is not shown (not available from the public REST API without a token + GraphQL); recent repos/pushes are shown instead.
- Blog editor is an HTML toolbar, not a WYSIWYG editor. Syntax highlighting is a small built-in highlighter, not Prism.
- Table of Contents "scroll-jacking"-free, but long nested TOCs are not collapsible per level.
- Technologies and Research are still edited as JSON in Admin > Portfolio content.
- No new backend tests for SocialLink/CurrentWork/GitHub.
