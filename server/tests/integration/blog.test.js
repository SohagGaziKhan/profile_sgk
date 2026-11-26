import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { startTestEnv, stopTestEnv, clearDb, createAdmin, loginAdmin, bearer } from '../helpers/testEnv.js';

let request; let H; let cat;
beforeAll(async () => { ({ request } = await startTestEnv()); });
afterAll(stopTestEnv);
beforeEach(async () => {
  await clearDb(); await createAdmin();
  H = bearer((await loginAdmin(request)).token);
  cat = (await request.post('/api/v1/blogs/categories').set(H).send({ name: 'Engineering' })).body.data;
});

const post = (over = {}) => ({ title: 'Hello World', shortDescription: 'Intro', content: '<p>Some content here</p>', category: cat._id, tags: ['node', 'express'], ...over });

describe('blog CMS', () => {
  it('drafts are private; publish/unpublish toggles visibility', async () => {
    const b = (await request.post('/api/v1/blogs').set(H).send(post())).body.data;
    expect(b.status).toBe('draft');
    expect((await request.get('/api/v1/blogs')).body.data).toHaveLength(0);
    expect((await request.get(`/api/v1/blogs/${b.slug}`)).status).toBe(404);
    expect((await request.get(`/api/v1/blogs/admin/${b._id}/preview`).set(H)).body.data.preview).toBe(true);
    expect((await request.get(`/api/v1/blogs/admin/${b._id}/preview`)).status).toBe(401);

    expect((await request.post(`/api/v1/blogs/${b._id}/publish`).set(H)).body.data.status).toBe('published');
    const pub = await request.get(`/api/v1/blogs/${b.slug}`);
    expect(pub.status).toBe(200);
    expect(pub.body.data.author.email).toBeUndefined(); // admin email never public
    expect(pub.body.data.author.name).toBeTruthy();

    await request.post(`/api/v1/blogs/${b._id}/unpublish`).set(H);
    expect((await request.get(`/api/v1/blogs/${b.slug}`)).status).toBe(404);
  });

  it('sanitizes HTML and validates structured content', async () => {
    const x = await request.post('/api/v1/blogs').set(H).send(post({ content: '<p>ok</p><script>alert(1)</script><img src=x onerror=alert(1)><a href="javascript:alert(1)">l</a>', status: 'published' }));
    expect(x.status).toBe(201);
    expect(x.body.data.content).not.toMatch(/script|onerror|javascript:/i);
    const blocks = await request.post('/api/v1/blogs').set(H).send(post({ title: 'Blocks', contentFormat: 'blocks', content: [{ type: 'heading', level: 2, text: 'Hi' }, { type: 'paragraph', text: '<script>x</script>Body' }] }));
    expect(blocks.status).toBe(201);
    expect(blocks.body.data.content[1].text).toBe('Body');
    expect((await request.post('/api/v1/blogs').set(H).send(post({ contentFormat: 'blocks', content: [{ type: 'rawhtml', html: '<b>' }] }))).status).toBe(422);
    expect((await request.post('/api/v1/blogs').set(H).send(post({ content: '<script>only</script>' }))).status).toBe(422);
  });

  it('search, category, tag, featured, pagination and related articles', async () => {
    const other = (await request.post('/api/v1/blogs/categories').set(H).send({ name: 'Life' })).body.data;
    const mk = (t, over) => request.post('/api/v1/blogs').set(H).send(post({ title: t, status: 'published', ...over }));
    await mk('Node tips', { tags: ['node'], isFeatured: true });
    await mk('Express guide', { tags: ['node', 'express'] });
    await mk('Weekend notes', { category: other._id, tags: ['life'] });
    expect((await request.get('/api/v1/blogs?q=express')).body.data).toHaveLength(1);
    expect((await request.get('/api/v1/blogs?category=life')).body.data).toHaveLength(1);
    expect((await request.get('/api/v1/blogs?category=missing')).body.data).toHaveLength(0);
    expect((await request.get('/api/v1/blogs?tag=node')).body.data).toHaveLength(2);
    expect((await request.get('/api/v1/blogs/featured')).body.data).toHaveLength(1);
    const page = await request.get('/api/v1/blogs?limit=2&page=2');
    expect(page.body.data).toHaveLength(1);
    expect(page.body.meta).toMatchObject({ total: 3, totalPages: 2, hasPrevPage: true });
    const rel = (await request.get('/api/v1/blogs/node-tips/related')).body.data.map((b) => b.slug);
    expect(rel[0]).toBe('express-guide');
    expect(rel).not.toContain('node-tips');
    expect((await request.delete(`/api/v1/blogs/categories/${cat._id}`).set(H)).status).toBe(409); // in use
  });

  it('scheduled posts stay hidden until due and publish exactly once', async () => {
    const at = new Date(Date.now() + 3600e3).toISOString();
    const b = (await request.post('/api/v1/blogs').set(H).send(post({ status: 'scheduled', scheduledAt: at }))).body.data;
    expect(b.status).toBe('scheduled');
    expect((await request.get('/api/v1/blogs')).body.data).toHaveLength(0);
    expect((await request.get(`/api/v1/blogs/${b.slug}`)).status).toBe(404);
    expect((await request.post(`/api/v1/blogs/${b._id}/schedule`).set(H).send({ scheduledAt: new Date(Date.now() - 1000).toISOString() })).status).toBe(422);

    const { publishDueScheduled } = await import('../../services/blog.service.js');
    expect(await publishDueScheduled()).toBe(0); // not due yet

    const { default: Blog } = await import('../../model/blog.model.js');
    await Blog.updateOne({ _id: b._id }, { scheduledAt: new Date(Date.now() - 1000) });
    const results = await Promise.all([publishDueScheduled(), publishDueScheduled(), publishDueScheduled()]); // concurrent runners
    expect(results.reduce((a, n) => a + n, 0)).toBe(1); // no duplicate publication
    expect(await publishDueScheduled()).toBe(0);
    const live = await request.get(`/api/v1/blogs/${b.slug}`);
    expect(live.status).toBe(200);
    expect(live.body.data.scheduledAt).toBeNull();
  });

  it('keeps public queries safe even if a scheduled post is mis-set to published in the future', async () => {
    const b = (await request.post('/api/v1/blogs').set(H).send(post())).body.data;
    const { default: Blog } = await import('../../model/blog.model.js');
    await Blog.updateOne({ _id: b._id }, { status: 'published', publishedAt: new Date(Date.now() + 86400e3) });
    expect((await request.get('/api/v1/blogs')).body.data).toHaveLength(0);
  });

  it('prevents duplicate slugs and requires an existing category', async () => {
    await request.post('/api/v1/blogs').set(H).send(post({ slug: 'my-slug' }));
    expect((await request.post('/api/v1/blogs').set(H).send(post({ slug: 'my-slug' }))).status).toBe(409);
    expect((await request.post('/api/v1/blogs').set(H).send(post({ category: 'c'.repeat(24) }))).status).toBe(422);
  });
});
