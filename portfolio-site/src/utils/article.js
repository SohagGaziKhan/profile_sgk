import { highlightCode } from './highlight.js';

export const slugifyHeading = (text) => text.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-') || 'section';

/**
 * Takes the (server-sanitized) article HTML, gives h2–h4 stable ids, highlights code blocks and returns the
 * processed HTML plus a nested table of contents. Runs through DOMParser, so nothing is executed.
 */
export function processArticleHtml(html) {
  const doc = new DOMParser().parseFromString(`<div id="root">${html || ''}</div>`, 'text/html');
  const root = doc.getElementById('root');
  const used = new Map();
  const toc = [];
  root.querySelectorAll('h2, h3, h4').forEach((heading) => {
    const text = heading.textContent.trim();
    if (!text) return;
    const base = slugifyHeading(text);
    const count = used.get(base) || 0;
    used.set(base, count + 1);
    const id = count ? `${base}-${count}` : base;
    heading.id = id;
    toc.push({ id, text, level: Number(heading.tagName[1]) });
  });
  root.querySelectorAll('pre code').forEach((code) => { if (!code.querySelector('*')) code.innerHTML = highlightCode(code.textContent); });
  root.querySelectorAll('pre:not(:has(code))').forEach((pre) => { pre.innerHTML = `<code>${highlightCode(pre.textContent)}</code>`; });
  root.querySelectorAll('table').forEach((table) => {
    const wrap = doc.createElement('div'); wrap.className = 'table-wrap';
    table.replaceWith(wrap); wrap.appendChild(table);
  });
  root.querySelectorAll('a[href^="http"]').forEach((a) => { a.target = '_blank'; a.rel = 'noopener noreferrer'; });
  return { html: root.innerHTML, toc };
}

export function blocksToToc(blocks) {
  const used = new Map();
  const toc = [];
  const withIds = (Array.isArray(blocks) ? blocks : []).map((block) => {
    if (block.type !== 'heading') return block;
    const level = Math.min(4, Math.max(2, block.level || 2));
    const base = slugifyHeading(block.text || '');
    const count = used.get(base) || 0;
    used.set(base, count + 1);
    const id = count ? `${base}-${count}` : base;
    toc.push({ id, text: block.text, level });
    return { ...block, id, level };
  });
  return { blocks: withIds, toc };
}
