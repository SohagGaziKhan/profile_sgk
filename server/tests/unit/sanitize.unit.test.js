import { describe, it, expect } from 'vitest';
import {
  sanitizeRichHtml, stripHtml, htmlToPlainText, isSafeHttpUrl, isSafeRelativePath, stripMongoOperators, escapeRegex,
} from '../../utils/sanitize.util.js';

describe('sanitizeRichHtml (XSS)', () => {
  it('removes script tags and event handlers', () => {
    const out = sanitizeRichHtml('<p onclick="x()">Hi</p><script>alert(1)</script><img src=x onerror=alert(1)>');
    expect(out).not.toMatch(/script|onclick|onerror|alert/i);
    expect(out).toContain('<p>Hi</p>');
  });
  it('blocks javascript:, data: and vbscript: URLs', () => {
    expect(sanitizeRichHtml('<a href="javascript:alert(1)">x</a>')).not.toMatch(/javascript/i);
    expect(sanitizeRichHtml('<img src="data:image/svg+xml;base64,AAAA">')).not.toMatch(/data:/i);
    expect(sanitizeRichHtml('<a href="vbscript:x">x</a>')).not.toMatch(/vbscript/i);
  });
  it('forces safe rel on links and keeps allowed formatting', () => {
    const out = sanitizeRichHtml('<a href="https://example.com" target="_blank">x</a><strong>b</strong>');
    expect(out).toContain('rel="noopener noreferrer nofollow"');
    expect(out).toContain('<strong>b</strong>');
  });
  it('drops iframes, style and form elements', () => {
    expect(sanitizeRichHtml('<iframe src="https://evil.test"></iframe><style>*{}</style><form><input></form>')).toBe('');
  });
});

describe('text helpers', () => {
  it('stripHtml removes all tags', () => {
    expect(stripHtml('<b>Hello</b> <script>x</script>world')).toBe('Hello world');
  });
  it('htmlToPlainText flattens markup', () => {
    expect(htmlToPlainText('<p>One</p><p>Two</p>')).toBe('OneTwo');
  });
  it('escapeRegex neutralizes regex metacharacters', () => {
    expect(new RegExp(escapeRegex('a.*b(')).test('a.*b(')).toBe(true);
    expect(new RegExp(escapeRegex('a.*b(')).test('aXXb(')).toBe(false);
  });
});

describe('URL validation', () => {
  it('accepts only http(s) without credentials', () => {
    expect(isSafeHttpUrl('https://example.com/a')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('ftp://example.com')).toBe(false);
    expect(isSafeHttpUrl('https://user:pw@example.com')).toBe(false);
    expect(isSafeHttpUrl('not a url')).toBe(false);
  });
  it('accepts only same-site relative paths', () => {
    expect(isSafeRelativePath('/uploads/a.png')).toBe(true);
    expect(isSafeRelativePath('//evil.com/x')).toBe(false);
    expect(isSafeRelativePath('/\\evil.com')).toBe(false);
    expect(isSafeRelativePath('uploads/a.png')).toBe(false);
  });
});

describe('stripMongoOperators (NoSQL injection)', () => {
  it('removes $-keys, dotted keys and prototype keys recursively', () => {
    const input = { a: 1, $where: 'x', nested: { $ne: null, ok: true, 'a.b': 1 }, list: [{ $gt: 1, v: 2 }] };
    stripMongoOperators(input);
    expect(input).toEqual({ a: 1, nested: { ok: true }, list: [{ v: 2 }] });
  });
});
