import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { startTestEnv, stopTestEnv, clearDb, createAdmin, loginAdmin, bearer, ADMIN } from '../helpers/testEnv.js';

let request;
beforeAll(async () => { ({ request } = await startTestEnv()); });
afterAll(stopTestEnv);
beforeEach(async () => { await clearDb(); await createAdmin(); });

describe('auth', () => {
  it('logs in, sets HttpOnly cookies and never exposes the hash', async () => {
    const { res } = await loginAdmin(request);
    expect(res.body.success).toBe(true);
    expect(JSON.stringify(res.body)).not.toMatch(/passwordHash|\$2[aby]\$/);
    const cookies = res.headers['set-cookie'].join(';');
    expect(cookies).toMatch(/access_token=[^;]+;.*HttpOnly/);
    expect(cookies).toMatch(/refresh_token=[^;]+;.*HttpOnly/);
    expect(cookies).toMatch(/SameSite=Lax/i);
  });

  it('rejects wrong credentials with a generic message', async () => {
    const bad = await request.post('/api/v1/auth/login').send({ email: ADMIN.email, password: 'WrongPassw0rd!!' });
    const unknown = await request.post('/api/v1/auth/login').send({ email: 'nobody@example.com', password: 'WrongPassw0rd!!' });
    expect(bad.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(bad.body.message).toBe(unknown.body.message);
  });

  it('locks the account after repeated failures (even with the right password afterwards)', async () => {
    for (let i = 0; i < 5; i++) await request.post('/api/v1/auth/login').send({ email: ADMIN.email, password: 'WrongPassw0rd!!' });
    const res = await request.post('/api/v1/auth/login').send({ email: ADMIN.email, password: ADMIN.password });
    expect(res.status).toBe(429);
  });

  it('status endpoint reports authentication state', async () => {
    expect((await request.get('/api/v1/auth/status')).body.data.authenticated).toBe(false);
    const { token } = await loginAdmin(request);
    const s = await request.get('/api/v1/auth/status').set(bearer(token));
    expect(s.body.data.authenticated).toBe(true);
    expect(s.body.data.admin.email).toBe(ADMIN.email);
  });

  it('logout revokes the session so the access token stops working', async () => {
    const { token, cookies } = await loginAdmin(request);
    const refresh = cookies.find((c) => c.startsWith('refresh_token=')).split(';')[0];
    const csrf = (await request.get('/api/v1/auth/status').set(bearer(token))).body.data.csrfToken;
    const out = await request.post('/api/v1/auth/logout').set('Cookie', refresh).set('X-CSRF-Token', csrf).send({});
    expect(out.status).toBe(200);
    expect((await request.get('/api/v1/admin/dashboard').set(bearer(token))).status).toBe(401);
  });

  it('rotates refresh tokens and revokes everything on reuse', async () => {
    const { res } = await loginAdmin(request);
    const rt1 = res.headers['set-cookie'].find((c) => c.startsWith('refresh_token=')).split(';')[0];
    const csrf = res.body.data.csrfToken;
    const r1 = await request.post('/api/v1/auth/refresh').set('Cookie', rt1).set('X-CSRF-Token', csrf).send({});
    expect(r1.status).toBe(200);
    const rt2 = r1.headers['set-cookie'].find((c) => c.startsWith('refresh_token=')).split(';')[0];
    expect(rt2).not.toBe(rt1);
    // replaying the old token = theft signal
    const replay = await request.post('/api/v1/auth/refresh').set('Cookie', rt1).set('X-CSRF-Token', csrf).send({});
    expect(replay.status).toBe(401);
    const afterReplay = await request.post('/api/v1/auth/refresh').set('Cookie', rt2).set('X-CSRF-Token', csrf).send({});
    expect(afterReplay.status).toBe(401);
  });

  it('cookie refresh requires the CSRF header', async () => {
    const { res } = await loginAdmin(request);
    const rt = res.headers['set-cookie'].find((c) => c.startsWith('refresh_token=')).split(';')[0];
    expect((await request.post('/api/v1/auth/refresh').set('Cookie', rt).send({})).status).toBe(403);
  });

  it('changes password, enforces policy and signs out other sessions', async () => {
    const a = await loginAdmin(request);
    const b = await loginAdmin(request);
    const weak = await request.post('/api/v1/auth/change-password').set(bearer(a.token)).send({ currentPassword: ADMIN.password, newPassword: 'weak' });
    expect(weak.status).toBe(422);
    const wrong = await request.post('/api/v1/auth/change-password').set(bearer(a.token)).send({ currentPassword: 'Nope1234567890!', newPassword: 'AnotherStr0ngPass!' });
    expect(wrong.status).toBe(422);
    const ok = await request.post('/api/v1/auth/change-password').set(bearer(a.token)).send({ currentPassword: ADMIN.password, newPassword: 'AnotherStr0ngPass!' });
    expect(ok.status).toBe(200);
    expect((await request.get('/api/v1/admin/dashboard').set(bearer(b.token))).status).toBe(401);
    expect((await request.get('/api/v1/admin/dashboard').set(bearer(a.token))).status).toBe(200);
    expect((await request.post('/api/v1/auth/login').send({ email: ADMIN.email, password: 'AnotherStr0ngPass!' })).status).toBe(200);
  });

  it('password reset is generic for unknown emails and works with a valid token', async () => {
    const generic = await request.post('/api/v1/auth/forgot-password').send({ email: 'ghost@example.com' });
    const real = await request.post('/api/v1/auth/forgot-password').send({ email: ADMIN.email });
    expect(generic.status).toBe(200);
    expect(real.body.message).toBe(generic.body.message);
    expect((await request.post('/api/v1/auth/reset-password').send({ token: 'x'.repeat(40), newPassword: 'AnotherStr0ngPass!' })).status).toBe(400);

    const { default: Admin } = await import('../../model/admin.model.js');
    const { sha256 } = await import('../../utils/token.util.js');
    const token = 'reset-token-for-test-0123456789abcdef';
    await Admin.updateOne({ email: ADMIN.email }, { resetTokenHash: sha256(token), resetTokenExpires: new Date(Date.now() + 60000) });
    expect((await request.post('/api/v1/auth/reset-password').send({ token, newPassword: 'BrandNewPassw0rd!' })).status).toBe(200);
    expect((await request.post('/api/v1/auth/reset-password').send({ token, newPassword: 'BrandNewPassw0rd!2' })).status).toBe(400); // single use
  });

  it('has no public registration endpoint', async () => {
    for (const p of ['/register', '/signup']) expect((await request.post(`/api/v1/auth${p}`).send(ADMIN)).status).toBe(404);
  });
});
