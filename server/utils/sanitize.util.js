import sanitizeHtml from 'sanitize-html';

const RICH_OPTIONS = {
  allowedTags: [
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'br', 'hr', 'blockquote', 'pre', 'code',
    'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'u', 's', 'sub', 'sup', 'a', 'img',
    'figure', 'figcaption', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'span',
  ],
  allowedAttributes: {
    a: ['href', 'title', 'target', 'rel'],
    img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
    code: ['class'],
    pre: ['class'],
    th: ['colspan', 'rowspan'],
    td: ['colspan', 'rowspan'],
  },
  allowedClasses: { code: [/^language-[a-z0-9+#-]+$/i], pre: [/^language-[a-z0-9+#-]+$/i] },
  allowedSchemes: ['http', 'https', 'mailto'],
  allowedSchemesByTag: { img: ['http', 'https'] },
  allowProtocolRelative: false,
  disallowedTagsMode: 'discard',
  transformTags: {
    a: (tagName, attribs) => {
      const next = { href: attribs.href, rel: 'noopener noreferrer nofollow' };
      if (attribs.title) next.title = attribs.title;
      if (attribs.target === '_blank') next.target = '_blank';
      return { tagName, attribs: next };
    },
    img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, loading: 'lazy' } }),
  },
};

/** Sanitizes untrusted rich text HTML against an allowlist. */
export const sanitizeRichHtml = (html = '') => sanitizeHtml(String(html), RICH_OPTIONS);

/** Strips every tag. Output stays entity-encoded (safe for any HTML context). `&amp;` is restored for readability. */
export const stripHtml = (value = '') =>
  sanitizeHtml(String(value), { allowedTags: [], allowedAttributes: {}, disallowedTagsMode: 'discard' })
    .replace(/&amp;/g, '&')
    .trim();

/** Plain text for search/reading-time: tags removed and entities decoded (never rendered as HTML). */
export const htmlToPlainText = (html = '') =>
  sanitizeHtml(String(html), { allowedTags: [], allowedAttributes: {} })
    .replace(/&(amp|lt|gt|quot|#39);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" }[e]))
    .replace(/\s+/g, ' ')
    .trim();

/** True for absolute http(s) URLs without embedded credentials. */
export function isSafeHttpUrl(value) {
  try {
    const u = new URL(value);
    return (u.protocol === 'https:' || u.protocol === 'http:') && !u.username && !u.password;
  } catch {
    return false;
  }
}

/** True for same-site relative paths ("/x") that cannot become protocol-relative or contain control chars. */
export function isSafeRelativePath(value) {
  return typeof value === 'string' && /^\/(?!\/)[^\s\\\u0000-\u001f]*$/.test(value);
}

/** Removes keys starting with "$" or containing "." (NoSQL operator injection) in place, recursively. */
export function stripMongoOperators(target, depth = 0) {
  if (!target || typeof target !== 'object' || depth > 12) return target;
  if (Array.isArray(target)) {
    target.forEach((v) => stripMongoOperators(v, depth + 1));
    return target;
  }
  for (const key of Object.keys(target)) {
    if (key.startsWith('$') || key.includes('.') || key === '__proto__' || key === 'constructor' || key === 'prototype') {
      delete target[key];
    } else {
      stripMongoOperators(target[key], depth + 1);
    }
  }
  return target;
}

export const escapeRegex = (s = '') => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
