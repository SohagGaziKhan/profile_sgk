import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import jwt from 'jsonwebtoken';
import { startTestEnv, stopTestEnv, clearDb, createAdmin, loginAdmin, bearer, ADMIN } from '../helpers/testEnv.js';

let request;
beforeAll(async () => { ({ request } = await startTestEnv()); });
afterAll(stopTestEnv);
beforeEach(async () => { await clearDb(); await createAdmin(); });

// Every administrative endpoint. Each must reject unauthenticated callers.
const PROTECTED = [
  ['get', '/profile/admin'], ['post', '/profile'], ['put', '/profile'], ['delete', '/profile'],
  ['get', '/skills/admin/list'], ['post', '/skills'], ['post', '/technologies'], ['post', '/projects'], ['get', '/projects/admin/list'],
  ['delete', '/projects/aaaaaaaaaaaaaaaaaaaaaaaa'], ['post', '/blogs'], ['get', '/blogs/admin/list'], ['post', '/blogs/aaaaaaaaaaaaaaaaaaaaaaaa/publish'],
  ['post', '/blogs/categories'], ['post', '/experience'], ['post', '/education'], ['post', '/certifications'], ['post', '/research'],
  ['put', '/theme'], ['post', '/theme/restore-default'], ['get', '/theme/admin'], ['put', '/layout'], ['post', '/layout/reset'],
  ['put', '/seo/global'], ['put', '/seo/pages/home'], ['get', '/media'], ['post', '/media/upload'], ['post', '/media/resume'],
  ['get', '/contact/messages'], ['put', '/contact/info'], ['get', '/admin/dashboard'], ['get', '/admin/settings'], ['put', '/admin/settings/site'],
  ['get', '/admin/audit-logs'], ['get', '/monitoring/diagnostics'], ['get', '/monitoring/metrics'], ['post', '/auth/change-password'],
];

describe('authorization', () => {
  it('rejects unauthenticated access to every protected endpoint', async () => {
    for (const [method, path] of PROTECTED) {
      const r = await request[method](`/api/v1${path}`).send({});
      expect(r.status, `${method.toUpperCase()} ${path}`).toBe(401);
    }
  });

  it('rejects malformed, tampered, wrong-secret, alg=none and expired tokens', async () => {
    const { token } = await loginAdmin(request);
    const payload = jwt.decode(token);
    const forged = jwt.sign({ ...payload, role: 'super_admin' }, 'attacker-secret-attacker-secret-1234567890', { algorithm: 'HS256' });
    const none = `${Buffer.from('{"alg":"none","typ":"JWT"}').toString('base64url')}.${Buffer.from(JSON.stringify(payload)).toString('base64url')}.`;
    const expired = jwt.sign({ sid: payload.sid }, process.env.JWT_ACCESS_SECRET, { subject: payload.sub, expiresIn: -10, issuer: 'portfolio-api', audience: 'portfolio-admin' });
    const wrongAud = jwt.sign({ sid: payload.sid }, process.env.JWT_ACCESS_SECRET, { subject: payload.sub, expiresIn: '5m', issuer: 'portfolio-api', audience: 'someone-else' });
    const noSession = jwt.sign({ sid: 'f'.repeat(24) }, process.env.JWT_ACCESS_SECRET, { subject: payload.sub, expiresIn: '5m', issuer: 'portfolio-api', audience: 'portfolio-admin' });
    for (const t of ['garbage', `${token}x`, forged, none, expired, wrongAud, noSession, '']) {
      expect((await request.get('/api/v1/admin/dashboard').set('Authorization', `Bearer ${t}`)).status, t.slice(0, 20)).toBe(401);
    }
  });

  it('never trusts client-supplied roles or identifiers (mass assignment / privilege escalation)', async () => {
    const H = bearer((await loginAdmin(request)).token);
    for (const extra of [{ role: 'super_admin' }, { author: 'a'.repeat(24) }, { _id: 'a'.repeat(24) }, { isAdmin: true }]) {
      const r = await request.post('/api/v1/projects').set(H).send({ title: 'x', shortDescription: 's', ...extra });
      expect(r.status, JSON.stringify(extra)).toBe(422); // strict schemas reject unknown fields
    }
    const proto = await request.post('/api/v1/projects').set(H).set('Content-Type', 'application/json').send('{"title":"x","shortDescription":"s","__proto__":{"admin":true}}');
    expect([201, 422]).toContain(proto.status);
    expect({}.admin).toBeUndefined();
    expect((await request.post('/api/v1/projects').set(H).send({ title: 'x', shortDescription: 's', role: 'super_admin' })).status).toBe(422);
    const { default: Admin } = await import('../../model/admin.model.js');
    expect(await Admin.countDocuments()).toBe(1);
    // the role cannot be changed through any endpoint, and admin documents have no write API
    expect((await request.put('/api/v1/auth/me').set(H).send({ role: 'x' })).status).toBe(404);
  });
});

describe('CSRF (cookie authentication)', () => {
  it('requires a session-bound X-CSRF-Token on unsafe cookie-authenticated requests', async () => {
    const { res, csrf } = await loginAdmin(request);
    const cookie = res.headers['set-cookie'].map((c) => c.split(';')[0]).filter((c) => c.startsWith('access_token='));
    const body = { title: 'CSRF', shortDescription: 's' };
    expect((await request.post('/api/v1/projects').set('Cookie', cookie).send(body)).status).toBe(403);
    expect((await request.post('/api/v1/projects').set('Cookie', cookie).set('X-CSRF-Token', 'wrong').send(body)).status).toBe(403);
    expect((await request.post('/api/v1/projects').set('Cookie', cookie).set('X-CSRF-Token', csrf).send(body)).status).toBe(201);
    expect((await request.get('/api/v1/admin/dashboard').set('Cookie', cookie)).status).toBe(200); // safe methods need no token
  });
  it("a CSRF token from another session is rejected", async () => {
    const a = await loginAdmin(request);
    const b = await loginAdmin(request);
    const cookieA = a.res.headers['set-cookie'].map((c) => c.split(';')[0]).filter((c) => c.startsWith('access_token='));
    expect((await request.post('/api/v1/projects').set('Cookie', cookieA).set('X-CSRF-Token', b.csrf).send({ title: 'x', shortDescription: 's' })).status).toBe(403);
  });
});

describe('injection', () => {
  it('login: NoSQL operator objects are rejected, not evaluated', async () => {
    for (const b of [{ email: { $ne: null }, password: { $ne: null } }, { email: ADMIN.email, password: { $gt: '' } }, { email: { $regex: '.*' }, password: 'x' }]) {
      expect((await request.post('/api/v1/auth/login').send(b)).status).toBe(422);
    }
  });
  it('query-string operators and prototype keys cannot alter queries', async () => {
    const H = bearer((await loginAdmin(request)).token);
    await request.post('/api/v1/projects').set(H).send({ title: 'Visible', shortDescription: 's', status: 'published' });
    await request.post('/api/v1/projects').set(H).send({ title: 'Hidden draft', shortDescription: 's' });
    for (const qs of ['status[$ne]=published', 'status[$exists]=false', 'category[$ne]=x', 'q[$regex]=.*', 'sort[$natural]=1', '__proto__[admin]=1', 'page[$gt]=0', 'limit=1;DROP']) {
      const r = await request.get(`/api/v1/projects?${qs}`);
      expect([200, 422], qs).toContain(r.status);
      if (r.status === 200) expect(r.body.data.every((p) => p.status === 'published')).toBe(true);
    }
    expect((await request.get('/api/v1/projects/admin/list').set(H).query({ 'status[$ne]': 'x' })).status).toBeLessThan(500);
  });
  it('regex search input is escaped (no ReDoS / wildcard dump)', async () => {
    const H = bearer((await loginAdmin(request)).token);
    await request.post('/api/v1/projects').set(H).send({ title: 'Alpha', shortDescription: 's', status: 'published' });
    const r = await request.get('/api/v1/projects').query({ q: '.*' });
    expect(r.status).toBe(200);
    expect(r.body.data).toHaveLength(0);
    expect((await request.get('/api/v1/projects').query({ q: '(a+)+$' })).status).toBe(200);
  });
  it('stored XSS payloads are neutralized across modules', async () => {
    const H = bearer((await loginAdmin(request)).token);
    const xss = '<img src=x onerror=alert(1)><script>alert(1)</script>';
    const p = await request.post('/api/v1/projects').set(H).send({ title: `T${xss}`, shortDescription: `S${xss}`, fullDescription: `<p>d</p>${xss}`, status: 'published' });
    expect(JSON.stringify(p.body.data)).not.toMatch(/<script|onerror/i);
    const prof = await request.post('/api/v1/profile').set(H).send({ fullName: `Jane${xss}`, biography: xss });
    expect(JSON.stringify(prof.body.data)).not.toMatch(/<script|onerror/i);
    await request.post('/api/v1/contact').send({ name: `V${xss}`, email: 'a@b.co', message: `Hello there ${xss}` });
    const msgs = await request.get('/api/v1/contact/messages').set(H);
    expect(JSON.stringify(msgs.body.data)).not.toMatch(/<script|onerror|<img/i);
  });
  it('rejects malformed JSON and oversized bodies safely', async () => {
    const bad = await request.post('/api/v1/auth/login').set('Content-Type', 'application/json').send('{"email":');
    expect(bad.status).toBe(400);
    expect(bad.body.success).toBe(false);
    const huge = await request.post('/api/v1/contact').send({ name: 'x', email: 'a@b.co', message: 'y'.repeat(2 * 1024 * 1024) });
    expect(huge.status).toBe(413);
  });
});

describe('information exposure & headers', () => {
  it('sets security headers and hides the framework', async () => {
    const r = await request.get('/api/v1/monitoring/health');
    expect(r.headers['x-powered-by']).toBeUndefined();
    expect(r.headers['x-content-type-options']).toBe('nosniff');
    expect(r.headers['content-security-policy']).toMatch(/default-src 'none'/);
    expect(r.headers['x-frame-options']).toBeDefined();
    expect(r.headers['x-request-id']).toBeTruthy();
  });
  it('CORS only allows configured origins', async () => {
    const ok = await request.get('/api/v1/monitoring/health').set('Origin', 'http://127.0.0.1:3010');
    expect(ok.headers['access-control-allow-origin']).toBe('http://127.0.0.1:3010');
    expect(ok.headers['access-control-allow-credentials']).toBe('true');
    const evil = await request.get('/api/v1/monitoring/health').set('Origin', 'https://evil.example');
    expect(evil.headers['access-control-allow-origin']).toBeUndefined();
    const pre = await request.options('/api/v1/projects').set('Origin', 'https://evil.example').set('Access-Control-Request-Method', 'POST');
    expect(pre.headers['access-control-allow-origin']).toBeUndefined();
  });
  it('errors never contain stack traces, file paths or DB details', async () => {
    const H = bearer((await loginAdmin(request)).token);
    const responses = [
      await request.get('/api/v1/projects/admin/zzz').set(H),
      await request.get('/api/v1/nope'),
      await request.post('/api/v1/projects').set(H).send({ title: 1 }),
      await request.get('/api/v1/projects/ba$d'),
    ];
    for (const r of responses) expect(JSON.stringify(r.body)).not.toMatch(/at .*\.js|node_modules|\/home\/|mongodb|stack|MongoServerError/i);
  });
  it('private contact messages and password hashes never appear in public responses', async () => {
    await request.post('/api/v1/contact').send({ name: 'V', email: 'secret-visitor@example.com', message: 'Private message body' });
    for (const p of ['/contact/info', '/profile', '/theme', '/layout', '/seo', '/projects', '/blogs']) {
      const t = JSON.stringify((await request.get(`/api/v1${p}`)).body);
      expect(t).not.toMatch(/secret-visitor|Private message|passwordHash|\$2[aby]\$/);
    }
  });
});

describe('login brute force', () => {
  it('records failed logins in the audit log without credentials', async () => {
    await request.post('/api/v1/auth/login').send({ email: ADMIN.email, password: 'WrongPassw0rd!!' });
    await new Promise((r) => setTimeout(r, 150));
    const { default: AuditLog } = await import('../../model/auditLog.model.js');
    const entry = await AuditLog.findOne({ action: 'auth.login', result: 'failure' }).lean();
    expect(entry).toBeTruthy();
    expect(JSON.stringify(entry)).not.toMatch(/WrongPassw0rd|admin@example/);
  });
});
