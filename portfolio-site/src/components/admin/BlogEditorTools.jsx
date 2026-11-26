import { useRef, useState } from 'react';
import { requestApi, resolveAssetUrl } from '../../api/client.js';
import { inputClass } from './AdminField.jsx';

const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
export const figureHtml = (img) => `\n<figure><img src="${esc(resolveAssetUrl(img.url))}" alt="${esc(img.alt)}" />${img.caption ? `<figcaption>${esc(img.caption)}</figcaption>` : ''}</figure>\n`;

const TOOLS = [
  ['H2', '<h2>', '</h2>', 'Heading 2'], ['H3', '<h3>', '</h3>', 'Heading 3'], ['B', '<strong>', '</strong>', 'Bold'], ['I', '<em>', '</em>', 'Italic'],
  ['• List', '<ul>\n  <li>', '</li>\n</ul>', 'Bulleted list'], ['1. List', '<ol>\n  <li>', '</li>\n</ol>', 'Numbered list'],
  ['Quote', '<blockquote>', '</blockquote>', 'Blockquote'], ['Code', '<pre><code class="language-js">', '</code></pre>', 'Code block'],
  ['Link', '<a href="https://">', '</a>', 'Link'],
  ['Table', '<table>\n  <thead><tr><th>Column</th><th>Column</th></tr></thead>\n  <tbody><tr><td>', '</td><td></td></tr></tbody>\n</table>', 'Table'],
];

/** HTML body editor: formatting toolbar, insert-at-cursor for images, and a sandboxed (script-free) preview. */
export default function BodyEditor({ value, onChange, images }) {
  const ref = useRef(null);
  const [preview, setPreview] = useState(false);

  function wrap(before, after) {
    const el = ref.current;
    if (!el) return;
    const { selectionStart: s, selectionEnd: e } = el;
    const next = `${value.slice(0, s)}${before}${value.slice(s, e)}${after}${value.slice(e)}`;
    onChange(next);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(s + before.length, e + before.length); });
  }
  const insertImage = (img) => wrap(figureHtml(img), '');

  const srcDoc = `<!doctype html><meta charset="utf-8"><style>body{font:16px/1.7 system-ui;background:#0b0b0f;color:#e8e4dc;margin:24px;max-width:760px}img{max-width:100%;border-radius:12px}pre{background:#15151a;padding:14px;border-radius:10px;overflow:auto}blockquote{border-left:3px solid #ff5a1f;margin-left:0;padding-left:16px;color:#aaa}a{color:#ff9a3c}th,td{border:1px solid #333;padding:6px 10px}figcaption{font-size:13px;color:#999;text-align:center}</style>${value}`;

  return (
    <div>
      <div className="mt-2 flex flex-wrap gap-1.5" role="toolbar" aria-label="Formatting">
        {TOOLS.map(([label, a, b, title]) => <button key={label} type="button" title={title} onClick={() => wrap(a, b)} className="rounded-lg border border-line px-2.5 py-1 text-xs text-muted hover:border-ember hover:text-white">{label}</button>)}
        {images.length > 0 && (
          <select aria-label="Insert image into article" value="" onChange={(e) => { if (e.target.value !== '') insertImage(images[Number(e.target.value)]); }} className="rounded-lg border border-line bg-ink px-2 py-1 text-xs text-muted">
            <option value="">Insert image…</option>
            {images.map((img, i) => <option key={img.url} value={i}>{img.caption || img.alt || img.url.split('/').pop()}</option>)}
          </select>
        )}
        <button type="button" onClick={() => setPreview((p) => !p)} className="ml-auto rounded-lg border border-ember/50 px-2.5 py-1 text-xs text-flame">{preview ? 'Edit' : 'Preview'}</button>
      </div>
      {preview
        ? <iframe title="Article preview" sandbox="" srcDoc={srcDoc} className="mt-2 h-[28rem] w-full rounded-xl border border-line bg-ink" />
        : <textarea ref={ref} required value={value} onChange={(e) => onChange(e.target.value)} rows={18} className={`${inputClass} font-mono text-xs`} placeholder="<p>Write your article here…</p>" aria-label="Article body (HTML)" />}
      <p className="mt-1 text-xs text-muted">Headings (H2–H4) automatically build the table of contents. HTML is sanitized again on the server.</p>
    </div>
  );
}

/** Article images with alt text and caption. Images can be inserted anywhere in the body. */
export function ArticleImages({ images, onChange, onInsert }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function upload(files) {
    setBusy(true); setError('');
    try {
      const added = [];
      for (const file of files) {
        const body = new FormData(); body.append('file', file); body.append('kind', 'image');
        // eslint-disable-next-line no-await-in-loop
        const { data } = await requestApi('media/upload', { method: 'POST', body });
        added.push({ url: data.url, alt: '', caption: '' });
      }
      onChange([...images, ...added]);
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  const set = (i, patch) => onChange(images.map((g, k) => (k === i ? { ...g, ...patch } : g)));
  return (
    <div>
      <p className="text-sm text-muted">Article images <span className="text-xs">(optional, add as many as you need)</span></p>
      <div className="mt-2 space-y-3">
        {images.map((img, i) => (
          <div key={`${img.url}-${i}`} className="flex flex-wrap items-center gap-2 rounded-xl border border-line p-3">
            <img src={resolveAssetUrl(img.url)} alt="" className="h-14 w-20 rounded-lg object-cover" />
            <input value={img.alt} onChange={(e) => set(i, { alt: e.target.value })} placeholder="Alt text" aria-label="Alt text" className={`${inputClass} mt-0 min-w-32 flex-1`} />
            <input value={img.caption} onChange={(e) => set(i, { caption: e.target.value })} placeholder="Caption" aria-label="Caption" className={`${inputClass} mt-0 min-w-32 flex-1`} />
            <button type="button" onClick={() => onInsert(img)} className="text-xs text-flame hover:text-white">Insert in body</button>
            <button type="button" onClick={() => onChange(images.filter((_, k) => k !== i))} className="text-xs text-red-300">Remove</button>
          </div>
        ))}
      </div>
      <label className="mt-3 inline-block cursor-pointer rounded-full border border-line px-4 py-2 text-xs hover:border-ember">{busy ? 'Uploading…' : 'Upload images'}<input type="file" multiple accept="image/png,image/jpeg,image/webp,image/avif" className="sr-only" onChange={(e) => upload([...e.target.files])} /></label>
      {error && <p role="alert" className="mt-2 text-xs text-red-300">{error}</p>}
    </div>
  );
}
