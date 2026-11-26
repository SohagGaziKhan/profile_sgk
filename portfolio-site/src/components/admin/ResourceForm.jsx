import { useEffect, useState } from 'react';
import { requestApi } from '../../api/client.js';
import { inputClass } from './AdminField.jsx';

const dateValue = (v) => (v ? new Date(v).toISOString().slice(0, 10) : '');

/** Convert an API document into editable form state. */
export function toForm(resource, doc) {
  const out = {};
  for (const f of resource.fields) {
    const v = doc?.[f.name];
    if (f.type === 'date') out[f.name] = dateValue(v);
    else if (f.type === 'list') out[f.name] = (v || []).join('\n');
    else if (f.type === 'refs') out[f.name] = (v || []).map((x) => (typeof x === 'object' ? x._id : x));
    else if (f.type === 'bool') out[f.name] = v ?? f.defaultValue ?? false;
    else if (f.type === 'gallery') out[f.name] = (v || []).map(({ url, alt }) => ({ url, alt: alt || '' }));
    else out[f.name] = v ?? f.defaultValue ?? (f.type === 'number' ? '' : '');
  }
  return out;
}

/** Convert form state into the JSON payload the validators expect. */
export function toPayload(resource, form, creating) {
  const out = {};
  for (const f of resource.fields) {
    const v = form[f.name];
    if (f.type === 'date') { if (v) out[f.name] = v; else if (f.nullable) out[f.name] = null; }
    else if (f.type === 'number') { if (v === '' || v == null) { if (f.nullable) out[f.name] = null; } else out[f.name] = Number(v); }
    else if (f.type === 'list') out[f.name] = String(v || '').split('\n').map((s) => s.trim()).filter(Boolean);
    else if (f.type === 'text' || f.type === 'textarea') { if (v === '' && (f.omitIfEmpty || (creating && !f.required && f.name === 'slug'))) continue; out[f.name] = v; }
    else out[f.name] = v;
  }
  return out;
}

export function ImageField({ field, value, onChange }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function upload(file) {
    if (!file) return;
    setBusy(true); setError('');
    try {
      const body = new FormData();
      body.append('file', file); body.append('kind', 'image');
      const { data } = await requestApi('media/upload', { method: 'POST', body });
      onChange(data.url);
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  return (
    <div>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <input type="text" value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="Image URL or upload →" className={`${inputClass} mt-0 flex-1`} aria-label={field.label} />
        <label className="cursor-pointer rounded-full border border-line px-4 py-2 text-xs hover:border-ember">{busy ? 'Uploading…' : 'Upload'}<input type="file" accept="image/png,image/jpeg,image/webp,image/avif" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} /></label>
        {value && <button type="button" onClick={() => onChange('')} className="text-xs text-muted hover:text-white">Remove</button>}
      </div>
      {value && <img src={value.startsWith('http') || value.startsWith('/') ? value : undefined} alt="" className="mt-3 hidden h-24 rounded-lg border border-line object-cover" />}
      {error && <p role="alert" className="mt-2 text-xs text-red-300">{error}</p>}
    </div>
  );
}

function GalleryField({ value = [], onChange }) {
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
        added.push({ url: data.url, alt: '' });
      }
      onChange([...value, ...added]);
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  const set = (i, patch) => onChange(value.map((g, idx) => (idx === i ? { ...g, ...patch } : g)));
  return (
    <div className="mt-2 space-y-3">
      {value.map((g, i) => (
        <div key={`${g.url}-${i}`} className="flex flex-wrap items-center gap-2 rounded-xl border border-line p-3">
          <span className="max-w-[40%] truncate text-xs text-muted">{g.url}</span>
          <input value={g.alt} onChange={(e) => set(i, { alt: e.target.value })} placeholder="Alt text" aria-label="Alt text" className={`${inputClass} mt-0 min-w-40 flex-1`} />
          <button type="button" disabled={i === 0} onClick={() => onChange(value.map((_, k) => value[k === i ? i - 1 : k === i - 1 ? i : k]))} className="text-xs text-muted hover:text-white disabled:opacity-30" aria-label="Move up">↑</button>
          <button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} className="text-xs text-red-300">Remove</button>
        </div>
      ))}
      <label className="inline-block cursor-pointer rounded-full border border-line px-4 py-2 text-xs hover:border-ember">{busy ? 'Uploading…' : 'Add images'}<input type="file" multiple accept="image/png,image/jpeg,image/webp,image/avif" className="sr-only" onChange={(e) => upload([...e.target.files])} /></label>
      {error && <p role="alert" className="text-xs text-red-300">{error}</p>}
    </div>
  );
}

function RefsField({ field, value = [], onChange }) {
  const [options, setOptions] = useState([]);
  useEffect(() => { requestApi(`${field.source}/admin/list?limit=100`).then(({ data }) => setOptions(data || [])).catch(() => setOptions([])); }, [field.source]);
  const toggle = (id) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  if (!options.length) return <p className="mt-2 text-xs text-muted">Nothing to select yet.</p>;
  return (
    <div className="mt-2 flex max-h-40 flex-wrap gap-2 overflow-auto">
      {options.map((o) => (
        <label key={o._id} className={`cursor-pointer rounded-full border px-3 py-1 text-xs ${value.includes(o._id) ? 'border-ember bg-ember/15 text-flame' : 'border-line text-muted'}`}>
          <input type="checkbox" className="sr-only" checked={value.includes(o._id)} onChange={() => toggle(o._id)} />{o.name || o.title}
        </label>
      ))}
    </div>
  );
}

export default function ResourceForm({ resource, form, setForm }) {
  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }));
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {resource.fields.map((f) => {
        const id = `f-${resource.key}-${f.name}`;
        const wide = ['textarea', 'list', 'image', 'gallery', 'refs'].includes(f.type);
        return (
          <div key={f.name} className={wide ? 'md:col-span-2' : ''}>
            {f.type === 'bool' ? (
              <label className="flex items-center gap-3 text-sm text-muted"><input type="checkbox" checked={!!form[f.name]} onChange={(e) => set(f.name, e.target.checked)} className="h-4 w-4 accent-[rgb(var(--color-ember))]" />{f.label}</label>
            ) : (
              <>
                <label htmlFor={id} className="text-sm text-muted">{f.label}{f.required && <span className="text-ember"> *</span>}</label>
                {f.type === 'textarea' && <textarea id={id} rows={f.rows || 4} value={form[f.name] ?? ''} onChange={(e) => set(f.name, e.target.value)} className={inputClass} />}
                {f.type === 'list' && <textarea id={id} rows={4} value={form[f.name] ?? ''} onChange={(e) => set(f.name, e.target.value)} className={inputClass} placeholder={f.hint} />}
                {(f.type === 'text' || f.type === 'number' || f.type === 'date') && <input id={id} type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'} list={f.datalist ? `${id}-list` : undefined} required={f.required} value={form[f.name] ?? ''} onChange={(e) => set(f.name, e.target.value)} className={inputClass} />}
                {f.datalist && <datalist id={`${id}-list`}>{f.datalist.map((o) => <option key={o} value={o} />)}</datalist>}
                {f.type === 'select' && <select id={id} value={form[f.name] ?? ''} onChange={(e) => set(f.name, e.target.value)} className={inputClass}>{f.options.map((o) => <option key={o} value={o}>{o ? o.replace(/_/g, ' ') : '—'}</option>)}</select>}
                {f.type === 'image' && <ImageField field={f} value={form[f.name]} onChange={(v) => set(f.name, v)} />}
                {f.type === 'gallery' && <GalleryField value={form[f.name]} onChange={(v) => set(f.name, v)} />}
                {f.type === 'refs' && <RefsField field={f} value={form[f.name]} onChange={(v) => set(f.name, v)} />}
                {f.hint && f.type !== 'list' && <p className="mt-1 text-xs text-muted">{f.hint}</p>}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
