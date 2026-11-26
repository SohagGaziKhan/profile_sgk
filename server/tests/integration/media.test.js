import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { startTestEnv, stopTestEnv, clearDb, createAdmin, loginAdmin, bearer } from '../helpers/testEnv.js';

let request; let H;
beforeAll(async () => { ({ request } = await startTestEnv()); });
afterAll(async () => { await stopTestEnv(); fs.rmSync(process.env.UPLOAD_DIR, { recursive: true, force: true }); });
beforeEach(async () => { await clearDb(); await createAdmin(); H = bearer((await loginAdmin(request)).token); });

const png = () => sharp({ create: { width: 40, height: 30, channels: 3, background: '#ff0000' } }).png().toBuffer();
const pdf = () => Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n');

describe('media uploads', () => {
  it('requires admin authentication', async () => {
    expect((await request.post('/api/v1/media/upload').attach('file', await png(), 'a.png')).status).toBe(401);
    expect((await request.get('/api/v1/media')).status).toBe(401);
  });

  it('accepts a real image, re-encodes it, stores metadata and serves it', async () => {
    const res = await request.post('/api/v1/media/upload').set(H).field('altText', 'A red box').attach('file', await png(), 'my photo.png');
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ kind: 'image', mimeType: 'image/png', extension: 'png', width: 40, height: 30, altText: 'A red box' });
    expect(res.body.data.storageKey).toMatch(/^\d{4}\/\d{2}\/[a-f0-9]{32}\.png$/); // server-generated name
    const served = await request.get(new URL(res.body.data.url).pathname);
    expect(served.status).toBe(200);
    expect(served.headers['x-content-type-options']).toBe('nosniff');
  });

  it('ignores the filename extension and client MIME: content decides', async () => {
    const renamed = await request.post('/api/v1/media/upload').set(H).attach('file', await png(), { filename: 'photo.jpg', contentType: 'application/pdf' });
    expect(renamed.status).toBe(201);
    expect(renamed.body.data.extension).toBe('png');
  });

  it('rejects executables, scripts, SVG, HTML and content/extension mismatches', async () => {
    const exe = Buffer.concat([Buffer.from('MZ'), Buffer.alloc(200)]);
    const cases = [
      ['evil.exe', exe], ['evil.png', exe], ['shell.php.png', await png()], ['x.svg', Buffer.from('<svg onload="alert(1)"/>')],
      ['x.png', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>')], ['p.html', Buffer.from('<script>alert(1)</script>')],
      ['plain.png', Buffer.from('just text pretending to be an image')], ['elf.png', Buffer.concat([Buffer.from([0x7f, 0x45, 0x4c, 0x46]), Buffer.alloc(100)])],
    ];
    for (const [name, buf] of cases) {
      const r = await request.post('/api/v1/media/upload').set(H).attach('file', buf, name);
      expect(r.status, name).toBe(422);
    }
    // a PDF is not allowed in the "image" kind
    expect((await request.post('/api/v1/media/upload').set(H).attach('file', pdf(), 'doc.pdf')).status).toBe(422);
  });

  it('enforces the size limit', async () => {
    const big = Buffer.concat([Buffer.from('%PDF-1.4\n'), Buffer.alloc(11 * 1024 * 1024)]);
    const r = await request.post('/api/v1/media/upload').set(H).field('kind', 'document').attach('file', big, 'big.pdf');
    expect(r.status).toBe(413);
  });

  it('stores documents and replaces the resume atomically, updating the profile', async () => {
    expect((await request.post('/api/v1/media/upload').set(H).field('kind', 'document').attach('file', pdf(), 'paper.pdf')).status).toBe(201);
    await request.post('/api/v1/profile').set(H).send({ fullName: 'Jane' });
    const r1 = await request.post('/api/v1/media/resume').set(H).attach('file', pdf(), 'cv.pdf');
    expect(r1.status).toBe(201);
    expect(r1.body.data.profileLinked).toBe(true);
    const r2 = await request.post('/api/v1/media/resume').set(H).attach('file', pdf(), 'cv2.pdf');
    const profile = (await request.get('/api/v1/profile')).body.data;
    expect(profile.resumeUrl).toBe(r2.body.data.media.url);
    const resumes = (await request.get('/api/v1/media?kind=resume').set(H)).body.data;
    expect(resumes).toHaveLength(1);
    const oldPath = path.join(process.env.UPLOAD_DIR, r1.body.data.media.storageKey);
    expect(fs.existsSync(oldPath)).toBe(false); // old file removed after commit
  });

  it('tracks usage and blocks deleting media that is in use', async () => {
    const m = (await request.post('/api/v1/media/upload').set(H).attach('file', await png(), 'a.png')).body.data;
    await request.post('/api/v1/profile').set(H).send({ fullName: 'Jane', profileImage: m.url });
    const detail = (await request.get(`/api/v1/media/${m._id}`).set(H)).body.data;
    expect(detail.usage).toEqual([{ resource: 'profile', id: expect.any(String) }]);
    expect((await request.delete(`/api/v1/media/${m._id}`).set(H)).status).toBe(409);
    expect((await request.patch(`/api/v1/media/${m._id}`).set(H).send({ altText: 'Updated' })).body.data.altText).toBe('Updated');
    expect((await request.delete(`/api/v1/media/${m._id}?force=true`).set(H)).status).toBe(200);
    expect(fs.existsSync(path.join(process.env.UPLOAD_DIR, m.storageKey))).toBe(false);
  });

  it('cannot read files outside the upload directory', async () => {
    for (const p of ['/uploads/../package.json', '/uploads/%2e%2e/package.json', '/uploads/..%2f..%2fapp.js']) {
      const r = await request.get(p);
      expect([400, 403, 404]).toContain(r.status);
      expect(r.text || '').not.toMatch(/portfolio-platform-server|express/);
    }
  });
});
