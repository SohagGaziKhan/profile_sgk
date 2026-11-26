import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { startTestEnv, stopTestEnv, clearDb, createAdmin } from '../helpers/testEnv.js';

let request; let Blog; let Project; let cat;
const N = 500;

beforeAll(async () => {
  ({ request } = await startTestEnv());
  await clearDb();
  const admin = await createAdmin();
  ({ default: Blog } = await import('../../model/blog.model.js'));
  ({ default: Project } = await import('../../model/project.model.js'));
  const { default: Category } = await import('../../model/category.model.js');
  cat = await Category.create({ name: 'Perf', slug: 'perf' });
  const now = Date.now();
  await Blog.insertMany(Array.from({ length: N }, (_, i) => ({
    title: `Post ${i}`, slug: `post-${i}`, shortDescription: 'desc', content: `<p>${'lorem ipsum '.repeat(50)}</p>`, plainText: 'lorem ipsum '.repeat(50),
    author: admin._id, category: cat._id, tags: [`t${i % 10}`], status: 'published', publishedAt: new Date(now - i * 1000),
  })));
  await Project.insertMany(Array.from({ length: N }, (_, i) => ({
    title: `Project ${i}`, slug: `project-${i}`, shortDescription: 'desc', category: `c${i % 5}`, status: 'published', publishedAt: new Date(now - i * 1000),
  })));
});
afterAll(stopTestEnv);

const p95 = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length * 0.95)];
async function timeIt(fn, n = 40) {
  const times = [];
  for (let i = 0; i < n; i++) { const s = performance.now(); await fn(); times.push(performance.now() - s); }
  return { p95: p95(times), avg: times.reduce((a, b) => a + b, 0) / n };
}

// Thresholds are deliberately generous so they flag regressions (e.g. a lost index), not machine speed.
describe(`public API response times (${N} blogs + ${N} projects)`, () => {
  it.each([
    ['/api/v1/blogs?limit=10'], ['/api/v1/blogs?limit=10&page=40'], ['/api/v1/blogs?tag=t3'], ['/api/v1/blogs?category=perf'],
    ['/api/v1/blogs/post-7'], ['/api/v1/projects?limit=10'], ['/api/v1/projects?category=c2&limit=10'], ['/api/v1/theme'], ['/api/v1/layout'],
  ])('GET %s stays fast', async (url) => {
    const r = await timeIt(() => request.get(url).expect(200));
    console.log(`${url}  avg ${r.avg.toFixed(1)}ms  p95 ${r.p95.toFixed(1)}ms`);
    expect(r.p95).toBeLessThan(400);
  });
});

describe('pagination correctness at scale', () => {
  it('walks every page without duplicates or gaps', async () => {
    const seen = new Set();
    for (let page = 1; page <= 50; page++) {
      const r = await request.get(`/api/v1/blogs?limit=10&page=${page}`).expect(200);
      r.body.data.forEach((b) => seen.add(b.slug));
      if (page === 1) expect(r.body.meta).toMatchObject({ total: N, totalPages: 50 });
    }
    expect(seen.size).toBe(N);
  });
});

describe('query plans', () => {
  it('public blog listing uses an index, not a collection scan', async () => {
    const plan = await Blog.find({ status: 'published', publishedAt: { $lte: new Date() } }).sort({ publishedAt: -1 }).limit(10).explain('queryPlanner');
    expect(JSON.stringify(plan.queryPlanner.winningPlan)).toMatch(/IXSCAN/);
    expect(JSON.stringify(plan.queryPlanner.winningPlan)).not.toMatch(/COLLSCAN/);
  });
  it('scheduler lookup uses the status/scheduledAt index', async () => {
    const plan = await Blog.find({ status: 'scheduled', scheduledAt: { $lte: new Date() } }).sort({ scheduledAt: 1 }).explain('queryPlanner');
    expect(JSON.stringify(plan.queryPlanner.winningPlan)).toMatch(/IXSCAN/);
  });
});

describe('concurrency', () => {
  it('handles 100 concurrent public requests with no failures', async () => {
    const start = performance.now();
    const results = await Promise.all(Array.from({ length: 100 }, (_, i) => request.get(i % 2 ? '/api/v1/blogs?limit=10' : '/api/v1/projects?limit=10')));
    const ms = performance.now() - start;
    console.log(`100 concurrent requests: ${ms.toFixed(0)}ms total`);
    expect(results.every((r) => r.status === 200)).toBe(true);
    expect(ms).toBeLessThan(10000);
  });
});
