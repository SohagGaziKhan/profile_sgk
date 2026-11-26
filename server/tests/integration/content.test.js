import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { startTestEnv, stopTestEnv, clearDb, createAdmin, loginAdmin, bearer } from '../helpers/testEnv.js';

let request; let H;
beforeAll(async () => { ({ request } = await startTestEnv()); });
afterAll(stopTestEnv);
beforeEach(async () => { await clearDb(); await createAdmin(); H = bearer((await loginAdmin(request)).token); });

describe('profile', () => {
  it('creates, hides private fields publicly, updates, deletes', async () => {
    expect((await request.get('/api/v1/profile')).status).toBe(404);
    const c = await request.post('/api/v1/profile').set(H).send({ fullName: 'Jane Dev', email: 'jane@example.com', phone: '+31 6 1234 5678', headline: 'Engineer' });
    expect(c.status).toBe(201);
    expect((await request.post('/api/v1/profile').set(H).send({ fullName: 'Again' })).status).toBe(409);
    const pub = await request.get('/api/v1/profile');
    expect(pub.body.data.fullName).toBe('Jane Dev');
    expect(pub.body.data.phone).toBeUndefined();
    expect(pub.body.data.email).toBe('jane@example.com');
    expect((await request.put('/api/v1/profile').set(H).send({ showPhone: true })).status).toBe(200);
    expect((await request.get('/api/v1/profile')).body.data.phone).toBeDefined();
    expect((await request.delete('/api/v1/profile').set(H)).status).toBe(200);
  });
});

describe('skills & technologies', () => {
  it('manages technologies and skills with referential integrity, never defaulting proficiency', async () => {
    const t = (await request.post('/api/v1/technologies').set(H).send({ name: 'Node.js', category: 'Backend' })).body.data;
    expect((await request.post('/api/v1/technologies').set(H).send({ name: 'node.js' })).status).toBe(409); // case-insensitive unique
    const bad = await request.post('/api/v1/skills').set(H).send({ name: 'API Design', technologies: ['f'.repeat(24)] });
    expect(bad.status).toBe(422);
    const s = (await request.post('/api/v1/skills').set(H).send({ name: 'API Design', technologies: [t._id] })).body.data;
    expect(s.proficiency).toBeNull();
    expect(s.experienceLevel).toBeNull();
    expect((await request.delete(`/api/v1/technologies/${t._id}`).set(H)).status).toBe(409);
    await request.patch(`/api/v1/skills/${s._id}`).set(H).send({ isVisible: false });
    expect((await request.get('/api/v1/skills')).body.data).toHaveLength(0);
    expect((await request.get('/api/v1/skills/admin/list').set(H)).body.data).toHaveLength(1);
    expect((await request.delete(`/api/v1/skills/${s._id}`).set(H)).status).toBe(200);
    expect((await request.delete(`/api/v1/technologies/${t._id}`).set(H)).status).toBe(200);
  });
});

describe('projects', () => {
  const base = { title: 'Portfolio Platform', shortDescription: 'A platform', category: 'Web' };
  it('full CRUD with slug uniqueness, draft hiding, filtering, search and pagination', async () => {
    const a = (await request.post('/api/v1/projects').set(H).send(base)).body.data;
    const b = (await request.post('/api/v1/projects').set(H).send(base)).body.data;
    expect(a.slug).toBe('portfolio-platform');
    expect(b.slug).toBe('portfolio-platform-2');
    expect((await request.post('/api/v1/projects').set(H).send({ ...base, slug: 'portfolio-platform' })).status).toBe(409);
    expect((await request.get('/api/v1/projects')).body.data).toHaveLength(0); // drafts are private
    expect((await request.get(`/api/v1/projects/${a.slug}`)).status).toBe(404);

    const pub = await request.patch(`/api/v1/projects/${a._id}`).set(H).send({ status: 'published', isFeatured: true, githubUrl: 'https://github.com/me/portfolio', supportUrl: 'https://example.com/help' });
    expect(pub.status).toBe(200);
    expect(pub.body.data.publishedAt).toBeTruthy();

    const list = await request.get('/api/v1/projects?featured=true&q=platform&page=1&limit=5&sort=-publishedAt');
    expect(list.body.data).toHaveLength(1);
    expect(list.body.meta).toMatchObject({ total: 1, page: 1, limit: 5 });
    expect((await request.get(`/api/v1/projects/${a.slug}`)).body.data.githubUrl).toBe('https://github.com/me/portfolio');

    // partial update re-validates the MERGED links
    expect((await request.patch(`/api/v1/projects/${a._id}`).set(H).send({ supportUrl: 'https://github.com/me/portfolio' })).status).toBe(422);
    expect((await request.patch(`/api/v1/projects/${a._id}`).set(H).send({ githubUrl: 'https://example.com/x' })).status).toBe(422);

    await request.patch(`/api/v1/projects/${a._id}`).set(H).send({ status: 'archived' });
    expect((await request.get('/api/v1/projects')).body.data).toHaveLength(0);
    expect((await request.delete(`/api/v1/projects/${b._id}`).set(H)).status).toBe(200);
  });
  it('does not show projects with a future publishedAt', async () => {
    await request.post('/api/v1/projects').set(H).send({ ...base, status: 'published', publishedAt: new Date(Date.now() + 86400e3).toISOString() });
    expect((await request.get('/api/v1/projects')).body.data).toHaveLength(0);
  });
  it('validates ids and unknown technologies', async () => {
    expect((await request.get('/api/v1/projects/admin/not-an-id').set(H)).status).toBe(422);
    expect((await request.post('/api/v1/projects').set(H).send({ ...base, technologies: ['b'.repeat(24)] })).status).toBe(422);
  });
});

describe('experience, education, certifications, research', () => {
  it('CRUD works with domain rules', async () => {
    expect((await request.post('/api/v1/experience').set(H).send({ jobTitle: 'Dev', company: 'Acme', startDate: '2022-01-01', endDate: '2021-01-01' })).status).toBe(422);
    const e = await request.post('/api/v1/experience').set(H).send({ jobTitle: 'Dev', company: 'Acme', startDate: '2022-01-01', isCurrent: true });
    expect(e.status).toBe(201);
    expect((await request.get('/api/v1/experience')).body.data).toHaveLength(1);

    expect((await request.post('/api/v1/education').set(H).send({ institution: 'Uni', degree: 'BSc', startYear: 2015, endYear: 2012 })).status).toBe(422);
    expect((await request.post('/api/v1/education').set(H).send({ institution: 'Uni', degree: 'BSc', startYear: 2015, endYear: 2019 })).status).toBe(201);

    const cert = await request.post('/api/v1/certifications').set(H).send({ name: 'AWS SA', issuer: 'AWS', issueDate: '2024-01-01', verificationUrl: 'https://verify.example.com/1' });
    expect(cert.status).toBe(201);
    expect((await request.post('/api/v1/certifications').set(H).send({ name: 'X', issuer: 'Y', issueDate: '2024-01-01', verificationUrl: 'javascript:alert(1)' })).status).toBe(422);

    const p = (await request.post('/api/v1/projects').set(H).send({ title: 'P', shortDescription: 's', status: 'published' })).body.data;
    const r = await request.post('/api/v1/research').set(H).send({ title: 'Study', abstract: 'Abstract', relatedProjects: [p._id], status: 'published' });
    expect(r.status).toBe(201);
    expect((await request.get('/api/v1/research/study')).body.data.relatedProjects[0].slug).toBe('p');
    expect((await request.delete(`/api/v1/projects/${p._id}`).set(H)).status).toBe(409); // referenced by research
    await request.post('/api/v1/research').set(H).send({ title: 'Draft one', abstract: 'x' });
    expect((await request.get('/api/v1/research')).body.data).toHaveLength(1);
  });
});

describe('theme, layout, seo, settings', () => {
  it('serves defaults, validates, versions and restores the theme', async () => {
    const d = await request.get('/api/v1/theme');
    expect(d.body.data.source).toBe('default');
    expect(d.body.data.light.primary).toBeDefined();
    expect((await request.put('/api/v1/theme').set(H).send({ light: { primary: 'red;}' } })).status).toBe(422);
    const u = await request.put('/api/v1/theme').set(H).send({ light: { primary: '#ff0000' }, defaultMode: 'dark' });
    expect(u.status).toBe(200);
    expect(u.body.data.version).toBe(1);
    const u2 = await request.put('/api/v1/theme').set(H).send({ dark: { text: '#eeeeee' } });
    expect(u2.body.data.version).toBe(2);
    expect(u2.body.data.light.primary).toBe('#ff0000'); // merged, not overwritten
    expect((await request.get('/api/v1/theme/admin').set(H)).body.data.history.length).toBe(1);
    const back = await request.post('/api/v1/theme/restore').set(H).send({ version: 1 });
    expect(back.body.data.version).toBe(3);
    const def = await request.post('/api/v1/theme/restore-default').set(H).send({});
    expect(def.body.data.light.primary).toBe('#c2410c');
    expect((await request.put('/api/v1/theme').send({ light: { primary: '#000000' } })).status).toBe(401);
  });

  it('validates layouts against predefined components and hides invisible items publicly', async () => {
    const admin = (await request.get('/api/v1/layout/admin').set(H)).body.data;
    expect(admin.sections.length).toBe(15);
    expect((await request.put('/api/v1/layout').set(H).send({ sections: [{ key: 'evil', title: 'x', description: '', order: 1, visible: true, layout: 'x' }] })).status).toBe(422);
    const sections = admin.sections.map((s) => (s.key === 'blog' ? { ...s, visible: false } : s));
    expect((await request.put('/api/v1/layout').set(H).send({ sections })).status).toBe(200);
    const pub = (await request.get('/api/v1/layout')).body.data;
    expect(pub.sections.find((s) => s.key === 'blog')).toBeUndefined();
    expect((await request.put('/api/v1/layout').set(H).send({ navigation: [{ label: 'x', href: 'javascript:alert(1)', order: 1, visible: true }] })).status).toBe(422);
  });

  it('manages SEO and builds sitemap data', async () => {
    expect((await request.put('/api/v1/seo/global').set(H).send({ siteName: 'Jane', titleTemplate: '%s | Jane', siteUrl: 'https://jane.dev' })).status).toBe(200);
    const page = await request.put('/api/v1/seo/pages/home').set(H).send({ metaTitle: 'Home', structuredData: { type: 'Person', name: 'Jane' } });
    expect(page.body.data.jsonLd['@type']).toBe('Person');
    expect((await request.put('/api/v1/seo/pages/home').set(H).send({ structuredData: { type: 'Person', onload: 'alert(1)' } })).status).toBe(422);
    expect((await request.get('/api/v1/seo/pages/home')).body.data.fullTitle).toBe('Home | Jane');
    await request.post('/api/v1/projects').set(H).send({ title: 'Shown', shortDescription: 's', status: 'published' });
    const sm = (await request.get('/api/v1/seo/sitemap')).body.data;
    expect(sm.entries.some((e) => e.loc === 'https://jane.dev/projects/shown')).toBe(true);
    expect((await request.get('/api/v1/seo/pages/unknown')).status).toBe(422);
  });
});

describe('contact', () => {
  const msg = { name: 'Visitor', email: 'v@example.com', subject: 'Hi', message: 'Hello, I would like to talk.' };
  it('accepts messages, keeps them private, supports admin workflow', async () => {
    expect((await request.post('/api/v1/contact').send(msg)).status).toBe(202);
    expect((await request.get('/api/v1/contact/messages')).status).toBe(401);
    const list = (await request.get('/api/v1/contact/messages').set(H)).body.data;
    expect(list).toHaveLength(1);
    expect(list[0].ipHash).toBeUndefined(); // never exposed
    const id = list[0]._id;
    expect((await request.patch(`/api/v1/contact/messages/${id}/status`).set(H).send({ status: 'read' })).body.data.status).toBe('read');
    expect((await request.delete(`/api/v1/contact/messages/${id}`).set(H)).status).toBe(200);
  });
  it('drops honeypot hits, flags link spam, suppresses duplicates, validates input', async () => {
    expect((await request.post('/api/v1/contact').send({ ...msg, website: 'http://spam.test' })).status).toBe(202);
    await request.post('/api/v1/contact').send({ ...msg, message: 'Buy http://a.test http://b.test http://c.test now please' });
    await request.post('/api/v1/contact').send(msg);
    await request.post('/api/v1/contact').send(msg);
    const visible = (await request.get('/api/v1/contact/messages').set(H)).body.data;
    expect(visible).toHaveLength(1);
    const spam = (await request.get('/api/v1/contact/messages?status=spam').set(H)).body.data;
    expect(spam).toHaveLength(1);
    expect((await request.post('/api/v1/contact').send({ ...msg, email: 'bad' })).status).toBe(422);
    expect((await request.post('/api/v1/contact').send({ ...msg, message: 'short' })).status).toBe(422);
  });
  it('contact info respects visibility switches', async () => {
    await request.put('/api/v1/contact/info').set(H).send({ email: 'me@example.com', phone: '+31 6 1234 5678', showPhone: false });
    const info = (await request.get('/api/v1/contact/info')).body.data;
    expect(info.email).toBe('me@example.com');
    expect(info.phone).toBeUndefined();
  });
});

describe('admin dashboard, audit and monitoring', () => {
  it('reports stats, records audit entries without secrets, and is read-only', async () => {
    await request.post('/api/v1/projects').set(H).send({ title: 'A', shortDescription: 's', status: 'published' });
    await request.post('/api/v1/projects').set(H).send({ title: 'B', shortDescription: 's' });
    const dash = (await request.get('/api/v1/admin/dashboard').set(H)).body.data;
    expect(dash.totals).toMatchObject({ projects: 2, publishedProjects: 1 });
    await new Promise((r) => setTimeout(r, 200)); // audit is written after the response finishes
    const logs = (await request.get('/api/v1/admin/audit-logs?action=project.created').set(H)).body.data;
    expect(logs.length).toBe(2);
    expect(logs[0]).toMatchObject({ resourceType: 'project', result: 'success' });
    expect(logs[0].requestId).toBeTruthy();
    expect(JSON.stringify(await request.get('/api/v1/admin/audit-logs').set(H).then((r) => r.body))).not.toMatch(/password|Bearer|eyJ/);
    const { default: AuditLog } = await import('../../model/auditLog.model.js');
    await expect(AuditLog.deleteMany({})).rejects.toThrow(/immutable/);
    await expect(AuditLog.updateOne({}, { action: 'x' })).rejects.toThrow(/immutable/);
    const doc = await AuditLog.findOne();
    doc.action = 'tampered';
    await expect(doc.save()).rejects.toThrow(/immutable/);
    expect((await request.delete('/api/v1/admin/audit-logs').set(H)).status).toBe(404);
  });
  it('settings are allowlisted and validated', async () => {
    expect((await request.put('/api/v1/admin/settings/site').set(H).send({ siteName: 'Mine' })).body.data.siteName).toBe('Mine');
    await request.put('/api/v1/admin/settings/site').set(H).send({ logo: '/uploads/logo.png', maintenanceMode: true });
    const publicSite = await request.get('/api/v1/site');
    expect(publicSite.body.data).toMatchObject({ siteName: 'Mine', logo: '/uploads/logo.png' });
    expect(publicSite.body.data.maintenanceMode).toBeUndefined();
    expect((await request.put('/api/v1/admin/settings/secrets').set(H).send({ a: 1 })).status).toBe(422);
    expect((await request.put('/api/v1/admin/settings/site').set(H).send({ evil: true })).status).toBe(422);
  });
  it('exposes minimal public health and protects diagnostics', async () => {
    const h = await request.get('/api/v1/monitoring/health');
    expect(h.status).toBe(200);
    expect(Object.keys(h.body.data).sort()).toEqual(['status', 'timestamp']);
    expect((await request.get('/api/v1/monitoring/ready')).status).toBe(200);
    expect((await request.get('/api/v1/monitoring/diagnostics')).status).toBe(401);
    expect((await request.get('/api/v1/monitoring/metrics')).status).toBe(401);
    const d = (await request.get('/api/v1/monitoring/diagnostics').set(H)).body.data;
    expect(d.database.ok).toBe(true);
    expect(JSON.stringify(d)).not.toMatch(/mongodb:\/\/|SECRET/i);
    expect((await request.get('/api/v1/monitoring/metrics').set(H)).text).toMatch(/http_requests_total/);
  });
  it('serves OpenAPI docs', async () => {
    expect((await request.get('/api/docs.json')).body.openapi).toBe('3.0.3');
  });
});
