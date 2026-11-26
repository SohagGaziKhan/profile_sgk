import { describe, it, expect } from 'vitest';
import { slugify, SLUG_REGEX } from '../../utils/slug.util.js';
import { parsePagination, paginationMeta, parseSort } from '../../helpers/pagination.helper.js';
import { sanitizeForLog, REDACTED } from '../../logging/logSanitizer.js';
import { csrfTokenFor, timingSafeEqualStr, sha256, signAccessToken, verifyAccessToken, hashIp } from '../../utils/token.util.js';
import { deepMerge } from '../../utils/merge.util.js';
import { ApiError } from '../../utils/ApiError.util.js';
import { sendSuccess, sendError } from '../../helpers/response.helper.js';
import { hasBlockedExtension } from '../../middleware/upload.middleware.js';
import { parseRefreshToken } from '../../services/auth.service.js';
import { prepareContent } from '../../services/blog.service.js';
import { buildJsonLd } from '../../services/seo.service.js';

describe('slug', () => {
  it('produces valid slugs', () => {
    expect(slugify('Hello, Wörld & Co!! 2026')).toBe('hello-world-and-co-2026');
    expect(SLUG_REGEX.test(slugify('  --Weird__Title--  '))).toBe(true);
    expect(slugify('')).toBe('');
  });
});

describe('pagination', () => {
  it('clamps values', () => {
    expect(parsePagination({ page: '-3', limit: '9999' })).toEqual({ page: 1, limit: 100, skip: 0 });
    expect(parsePagination({ page: '3', limit: '20' }).skip).toBe(40);
  });
  it('builds metadata', () => {
    expect(paginationMeta(95, 10, 10)).toMatchObject({ totalPages: 10, hasNextPage: false, hasPrevPage: true });
  });
  it('only sorts by allowlisted fields', () => {
    expect(parseSort('-title,$where', ['title'], {})).toEqual({ title: -1 });
    expect(parseSort('evil', ['title'], { a: 1 })).toEqual({ a: 1 });
  });
});

describe('log sanitizer', () => {
  it('redacts credentials at any depth and handles cycles', () => {
    const o = { user: 'a', password: 'p', nested: { Authorization: 'Bearer x', refreshToken: 'r', ok: 1 } };
    o.self = o;
    const s = sanitizeForLog(o);
    expect(s.password).toBe(REDACTED);
    expect(s.nested.Authorization).toBe(REDACTED);
    expect(s.nested.refreshToken).toBe(REDACTED);
    expect(s.nested.ok).toBe(1);
    expect(s.self).toBe('[Circular]');
  });
});

describe('tokens', () => {
  it('csrf token is deterministic per session and differs between sessions', () => {
    expect(csrfTokenFor('s1')).toBe(csrfTokenFor('s1'));
    expect(csrfTokenFor('s1')).not.toBe(csrfTokenFor('s2'));
  });
  it('timingSafeEqualStr compares correctly', () => {
    expect(timingSafeEqualStr('abc', 'abc')).toBe(true);
    expect(timingSafeEqualStr('abc', 'abd')).toBe(false);
    expect(timingSafeEqualStr('abc', undefined)).toBe(false);
  });
  it('signs and verifies access tokens, rejecting tampering', () => {
    const t = signAccessToken({ adminId: 'a1', sessionId: 's1', role: 'super_admin' });
    expect(verifyAccessToken(t).sid).toBe('s1');
    expect(() => verifyAccessToken(`${t}x`)).toThrow();
  });
  it('hashes values without revealing them', () => {
    expect(sha256('a')).toHaveLength(64);
    expect(hashIp('1.2.3.4')).not.toContain('1.2.3.4');
  });
  it('parses refresh tokens strictly', () => {
    expect(parseRefreshToken(`${'a'.repeat(24)}.${'B'.repeat(43)}`)).toBeTruthy();
    expect(parseRefreshToken('nope')).toBeNull();
    expect(parseRefreshToken({ $ne: 1 })).toBeNull();
  });
});

describe('misc utils', () => {
  it('deepMerge merges objects, replaces arrays, ignores prototype keys', () => {
    expect(deepMerge({ a: { b: 1, c: 2 }, l: [1] }, { a: { b: 9 }, l: [2, 3] })).toEqual({ a: { b: 9, c: 2 }, l: [2, 3] });
    const polluted = deepMerge({}, JSON.parse('{"__proto__":{"x":1}}'));
    expect({}.x).toBeUndefined();
    expect(polluted.x).toBeUndefined();
  });
  it('response helpers follow the standard envelope', () => {
    const res = { status(c) { this.c = c; return this; }, json(b) { this.b = b; return this; } };
    sendSuccess(res, { data: { a: 1 }, meta: { page: 1 } });
    expect(res.b).toEqual({ success: true, message: 'Operation completed successfully', data: { a: 1 }, meta: { page: 1 } });
    sendError(res, { status: 400, message: 'bad', errors: [1] });
    expect(res).toMatchObject({ c: 400, b: { success: false, message: 'bad', errors: [1] } });
  });
  it('ApiError hides 5xx details', () => {
    expect(ApiError.internal().expose).toBe(false);
    expect(ApiError.notFound().expose).toBe(true);
  });
  it('blocks executable and double extensions', () => {
    for (const n of ['a.exe', 'a.php.png', 'x.svg', 'p.html', 'run.SH', 'a.png.js']) expect(hasBlockedExtension(n)).toBe(true);
    for (const n of ['photo.png', 'cv.pdf', 'my.photo.jpeg']) expect(hasBlockedExtension(n)).toBe(false);
  });
  it('prepareContent sanitizes html and computes reading time', () => {
    const r = prepareContent('html', `<p>${'word '.repeat(450)}</p><script>x</script>`);
    expect(r.content).not.toContain('script');
    expect(r.readingTime).toBe(3);
    expect(() => prepareContent('blocks', [{ type: 'script' }])).toThrow();
  });
  it('builds JSON-LD only from validated fields', () => {
    expect(buildJsonLd({ type: 'Person', name: 'Me' })).toEqual({ '@context': 'https://schema.org', '@type': 'Person', name: 'Me' });
    expect(buildJsonLd(null)).toBeNull();
  });
});
