# Portfolio Platform: Backend

Secure, modular REST API for a dynamic personal portfolio: public website reads, Super Admin management of
every piece of content, theme, layout and SEO.

**Stack:** Node.js 20+ · Express 4 · MongoDB/Mongoose 8 · Zod · JWT (+ rotating refresh tokens) · bcrypt · Helmet · Pino · Multer + sharp + file-type · node-cron · Swagger UI · Vitest + Supertest.

> **Verification status.** See [Honest status](#honest-status) at the bottom. In short: this code was written and syntax/static-checked, but the **test suite had not been executed** when this was delivered. Run `npm test` yourself before relying on it.

---

## 1. Installation

```bash
cd server
npm install
cp .env.example .env      # then edit it (see §2)
```

Requirements: Node ≥ 20.11, MongoDB 6+ (local, Docker or Atlas).

```bash
docker run -d --name mongo -p 27017:27017 mongo:7     # quick local MongoDB
```

## 2. Environment variables

All variables are documented in `.env.example` and validated at boot (`config/app.config.js`); the server refuses to
start with missing or weak secrets. Important ones:

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | Mongo connection string |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | ≥ 32 chars, **different** values. Generate: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `CORS_ORIGINS` | Comma-separated exact origins allowed to call the API with credentials |
| `COOKIE_SECURE`, `COOKIE_SAMESITE` | Default `true` in production. `SameSite=none` requires `Secure`. Use `none` only if the frontend is on another site |
| `TRUST_PROXY` | Number of reverse-proxy hops (needed for correct client IPs and rate limiting behind a proxy) |
| `STORAGE_DRIVER` | `local` (dev) or `s3` (S3-compatible production storage) |
| `PUBLIC_BASE_URL` | Public URL of this API (used to build upload URLs) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Used **only** by `npm run seed:admin` |
| `ADMIN_RESET` | Default `false`; set to `true` only for an explicit local Super Admin password reset |
| `AUDIT_RETENTION_DAYS`, `CONTACT_RETENTION_DAYS` | `0` = keep forever; otherwise a TTL index expires old records |

## 3. Database setup & admin initialization

```bash
npm run migrate          # build indexes (autoIndex is OFF in production)
npm run seed:defaults    # persist profile, theme, layout and site defaults for public pages
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='A-Long-Passw0rd!' npm run seed:admin
```

* There is **no registration endpoint**. The only way to create the Super Admin is the seeder.
* The seeder refuses weak passwords, never overwrites an existing admin unless `ADMIN_RESET=true` is explicitly set, and never prints the password. Remove `ADMIN_RESET` and `ADMIN_PASSWORD` from the environment afterwards.
* Password policy: 12–72 characters, with upper-case, lower-case and a digit.

```bash
npm run seed:demo          # add clearly-labelled sample content for public pages to MongoDB
npm run seed:demo:remove   # removes exactly that sample content
npm run dev     # watch mode
npm start       # production
```

The demo seeder is idempotent and includes sample skills, services (including service-detail routes), projects,
experience, education, certifications, current work and social links. It also seeds published sample blog posts
when an Admin exists, since each post needs a real author. Without an Admin, it seeds the other content and reports
that blogs were skipped; run `npm run seed:admin` and then rerun `npm run seed:demo` to add them. These records are
served through the existing API; the service list and detail pages do not rely on hardcoded service data.

API docs (Swagger UI): `http://localhost:5001/api/docs` (disabled by default in production; set `SWAGGER_ENABLED=true`). The local API defaults to port `5001` to avoid macOS AirPlay Receiver's usual port `5000`; override it with `PORT` if needed.

## 4. Architecture

```
routes → middleware (auth, validate, audit) → controller → service → model
```

* `routes/`: URL wiring only. `crud.routes.js` is the shared public-read / admin-write router factory.
* `controller/`: HTTP in/out. No business rules.
* `services/`: all business logic, referential checks, publishing rules, scheduler, storage drivers (`services/storage/`).
* `validators/`: strict Zod schemas. Unknown keys are **rejected**, so mass assignment is impossible. Validated output replaces `req.body/query/params`.
* `model/`: Mongoose schemas, indexes, unique slugs.
* `logging/`, `observability/`: sanitized structured logs, metrics, health, diagnostics.

URL convention for every content resource:

| Access | Endpoint |
|---|---|
| public | `GET /api/v1/<resource>` · `GET /api/v1/<resource>/:idOrSlug` |
| admin | `GET /<resource>/admin/list` · `GET /<resource>/admin/:id` · `POST /` · `PUT/PATCH /:id` · `DELETE /:id` |

## 5. API overview (`/api/v1`)

Full list at `/api/docs`. Resources: `auth`, public site branding (`GET /site`), `profile`, `skills`, `technologies`, `projects`, `blogs` (+`/blogs/categories`),
`experience`, `education`, `certifications`, `research`, `theme`, `layout`, `seo`, `media`, `contact`, `admin`
(dashboard, settings, audit logs), `monitoring`.

Blog specifics: `POST /blogs/:id/publish | unpublish | schedule`, `GET /blogs/admin/:id/preview`, `GET /blogs/:slug/related`, `GET /blogs/featured`,
list filters `?q=&category=<slug>&tag=&featured=&page=&limit=&sort=-publishedAt`.

### Response format

```json
{ "success": true,  "message": "…", "data": {}, "meta": { "total": 0, "page": 1, "limit": 10, "totalPages": 1, "hasNextPage": false, "hasPrevPage": false } }
{ "success": false, "message": "Validation failed", "errors": [ { "location": "body", "path": "title", "message": "Required" } ] }
```

| Status | Meaning |
|---|---|
| 400 | Malformed JSON / identifier |
| 401 | Not authenticated / invalid or expired token |
| 403 | Forbidden, including CSRF failure |
| 404 | Not found (also returned for drafts requested publicly) |
| 409 | Conflict: duplicate unique value, resource still referenced, concurrent modification |
| 413 | Body or file too large |
| 422 | Validation failed |
| 429 | Rate limited / account locked |
| 5xx | Generic message only; details are in server logs, correlated by `X-Request-Id` |

## 6. Authentication

* `POST /auth/login` → sets three cookies and returns `{ admin, csrfToken, accessToken }`.
  * `access_token`: HttpOnly, short-lived (default 15 min) JWT (HS256, issuer/audience pinned).
  * `refresh_token`: HttpOnly, `Path=/api/v1/auth`, rotated on every use. Reusing an already-rotated token revokes **all** sessions.
  * `csrf_token`: readable by JS; an HMAC bound to the session.
* **Cookie (browser) clients:** send `credentials: 'include'` and, on every `POST/PUT/PATCH/DELETE` (and `/auth/refresh`, `/auth/logout`), the header `X-CSRF-Token: <csrfToken>`.
* **API clients:** `Authorization: Bearer <accessToken>` (no CSRF header needed). `POST /auth/refresh` accepts `{ "refreshToken": "…" }` in the body for non-cookie clients.
* Sessions are server-side: logout, password change (other devices) and reset invalidate tokens immediately.
* Lockout: `MAX_LOGIN_ATTEMPTS` failures → locked for `LOCKOUT_MINUTES`; failed logins are rate-limited per IP and audited.
* `GET /auth/status` never errors; it returns `{ authenticated: false }` when not signed in.
* Password reset: `POST /auth/forgot-password` (always generic response) then `POST /auth/reset-password`. **Email delivery requires SMTP**: install `nodemailer` and set `SMTP_*`. Without it, the link is only logged in development.

## 7. Security summary

Helmet (strict CSP for API), exact-origin CORS, body limit 1 MB, global + per-route rate limits, Zod strict validation, `$`-key stripping for NoSQL operators, regex-escaped search, sort/filter allow-lists, HTML sanitization (allow-list) for rich text, plain-text stripping for other fields, URL scheme allow-lists, CSS-injection-proof theme values, closed set of layout components, server-generated structured data (no raw JSON-LD), uploads validated by magic bytes + re-encoded images (SVG/HTML/executables rejected), keyed IP hashing (no raw IPs stored), append-only audit log, sanitized error responses.

Residual risks to know about: PDFs/DOCX are stored as uploaded (content-sniffed, not scanned for malware, so add AV scanning if untrusted users could ever upload); rate-limit counters are per-process (use a shared store such as Redis for multi-instance deployments); `code` blocks in blog JSON are raw text and **must be rendered as text, never as HTML**.

## 8. Scheduled publishing

`status: "scheduled"` + `scheduledAt` (future). A cron job (`services/scheduler.service.js`) runs every minute and on boot (catch-up).
Each post is flipped by one atomic `findOneAndUpdate({status:'scheduled', scheduledAt:{$lte:now}})`, so overlapping ticks and multiple instances cannot publish twice. Public queries additionally require `status:'published' AND publishedAt <= now`, so nothing leaks early even if the job is down. `publishedAt` is set to the scheduled time. Failures are logged and retried on the next tick.

## 9. Media

`POST /media/upload` (multipart field `file`, optional `kind=image|document`, `altText`, `title`), `POST /media/resume`.
Images are re-encoded (EXIF/GPS stripped, max 2560 px); allowed types: JPEG, PNG, WebP, GIF, PDF, DOCX. Storage is behind `services/storage`:
`local` (dev) or `s3` (any S3-compatible store; requires `@aws-sdk/client-s3`). **Do not use `local` on ephemeral hosting.**
Deleting media that is referenced by a profile/project/blog/etc. returns 409 unless `?force=true`.
Resume replacement (new file, `profile.resumeUrl`, old record) runs in a transaction when MongoDB supports it (replica set/Atlas) and falls back to sequential operations on a standalone server.

## 10. Observability

* Structured JSON logs (Pino), request IDs (`X-Request-Id` accepted if well-formed, always returned), secret redaction, no request bodies logged.
* Public: `GET /monitoring/health` (liveness), `GET /monitoring/ready` (DB round-trip, no details).
* Admin only: `GET /monitoring/diagnostics`, `GET /monitoring/metrics` (Prometheus text, in-process counters/histograms).
* Not OpenTelemetry. `observability/tracing.js` provides lightweight slow-span logging.
* No visitor analytics are collected. The dashboard reports content statistics only.

## 11. Testing

```bash
npm test                  # everything
npm run test:unit
npm run test:integration
npm run test:security
npm run test:performance
npm run audit             # dependency vulnerabilities
```

Integration tests use `mongodb-memory-server` (downloads a MongoDB binary on first run, so network access is needed once).

## 12. Deployment

1. Provision MongoDB (Atlas recommended: replica set, backups, TLS).
2. Set production env: strong unique secrets, `NODE_ENV=production`, `CORS_ORIGINS`, `PUBLIC_BASE_URL`, `CLIENT_URL`, `TRUST_PROXY`, `STORAGE_DRIVER=s3` + `S3_*`.
3. `npm ci --omit=dev && npm run migrate && npm run seed:admin && npm start`.
4. Terminate TLS at a reverse proxy/load balancer and forward `X-Forwarded-*`. Point health checks at `/api/v1/monitoring/ready`.
5. Run a single scheduler per deployment or several; either is safe because publication is atomic.
6. The process handles `SIGTERM` gracefully (stops scheduler, drains requests, closes DB).

## 13. Backup & recovery

* **Database:** Atlas continuous backups / point-in-time restore, or `mongodump --uri "$MONGODB_URI" --gzip --archive=portfolio-$(date +%F).gz` on a schedule; restore with `mongorestore --uri "$MONGODB_URI" --gzip --archive=<file> --drop`.
* **Media:** with S3, enable bucket versioning and cross-region replication; with local storage, back up `UPLOAD_DIR` together with the DB dump (the `media` collection references files by `storageKey`).
* **Test restores** regularly. After restoring, run `npm run migrate` to ensure indexes.
* Theme versions (last 20) are stored inside the theme document; audit logs are append-only and included in dumps.

## 14. Honest status

| Area | State |
|---|---|
| All modules in the spec (auth, profile, skills, technologies, projects, blog CMS, theme, layout, SEO, media, experience, education, certifications, research, contact, dashboard, audit, monitoring) | Implemented |
| Syntax of every file, relative imports and named exports | Checked statically |
| `npm install`, running the server, running unit/integration/security/performance tests, dependency audit | **Not executed** at delivery time (no network or MongoDB available in the build environment). Expect to fix small issues on first run |
| S3 driver, SMTP password-reset email | Written, **untested**; require optional packages |
| OpenTelemetry tracing, shared (Redis) rate-limit store, malware scanning of uploads, visitor analytics | Not implemented |
| `swagger` | Endpoint-level documentation generated from a table; request/response body schemas are not detailed |
