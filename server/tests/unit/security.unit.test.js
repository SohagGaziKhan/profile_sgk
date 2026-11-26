import { describe, it, expect } from 'vitest';
import express from 'express';
import supertest from 'supertest';
import { createLimiter } from '../../middleware/rateLimit.middleware.js';
import { errorHandler, notFound } from '../../middleware/error.middleware.js';
import { mongoSanitize } from '../../middleware/security.middleware.js';
import { requestId } from '../../middleware/requestId.middleware.js';

describe('rate limiting', () => {
  it('returns 429 in the standard envelope after the limit', async () => {
    const app = express();
    app.use(createLimiter({ max: 3, windowMs: 60_000 }));
    app.get('/x', (_req, res) => res.json({ ok: true }));
    const r = supertest(app);
    for (let i = 0; i < 3; i++) expect((await r.get('/x')).status).toBe(200);
    const blocked = await r.get('/x');
    expect(blocked.status).toBe(429);
    expect(blocked.body).toMatchObject({ success: false });
  });
});

describe('error handler', () => {
  const build = (thrower) => {
    const app = express();
    app.use(requestId);
    app.get('/boom', thrower);
    app.use(notFound);
    app.use(errorHandler);
    return supertest(app);
  };
  it('never leaks stack traces, paths or internal messages on 500', async () => {
    const res = await build(() => { throw new Error('connect ECONNREFUSED mongodb://user:secret@10.0.0.5/db /srv/app/x.js'); }).get('/boom');
    expect(res.status).toBe(500);
    const text = JSON.stringify(res.body);
    expect(text).not.toMatch(/secret|ECONNREFUSED|\/srv|stack|mongodb:/i);
    expect(res.body).toEqual({ success: false, message: 'Internal server error', errors: [] });
  });
  it('returns 404 envelope for unknown routes', async () => {
    const res = await build(() => {}).get('/nope');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
  it('echoes a request id header', async () => {
    const res = await build(() => {}).get('/nope').set('X-Request-Id', 'abc12345-test');
    expect(res.headers['x-request-id']).toBe('abc12345-test');
    const bad = await build(() => {}).get('/nope').set('X-Request-Id', 'bad id\twith spaces');
    expect(bad.headers['x-request-id']).not.toBe('bad id\twith spaces');
  });
});

describe('mongoSanitize middleware', () => {
  it('strips operators from body and query', async () => {
    const app = express();
    app.use(express.json());
    app.use(mongoSanitize);
    app.post('/e', (req, res) => res.json({ body: req.body, query: req.query }));
    const res = await supertest(app).post('/e?q[$ne]=1&ok=2').send({ a: { $gt: '' }, b: 1 });
    expect(res.body).toEqual({ body: { a: {}, b: 1 }, query: { q: {}, ok: '2' } });
  });
});
