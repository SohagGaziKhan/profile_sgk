import { useEffect, useState } from 'react';
import ApiState from '../../components/ApiState.jsx';
import { inputClass } from '../../components/admin/AdminField.jsx';
import ResourceForm, { toForm, toPayload } from '../../components/admin/ResourceForm.jsx';
import SaveStatus from '../../components/admin/SaveStatus.jsx';
import { RESOURCES } from '../../admin/resources.js';
import { announceContentUpdated, requestApi } from '../../api/client.js';
import useApiResource from '../../hooks/useApiResource.js';

const referenceFields = new Set(['technologies', 'relatedProjects', 'category', 'author']);

function editableData(value, field = '', topLevel = false) {
  if (Array.isArray(value)) {
    if (referenceFields.has(field)) return value.map((item) => typeof item === 'object' && item?._id ? item._id : item);
    return value.map((item) => editableData(item));
  }
  if (!value || typeof value !== 'object') return value;
  const result = {};
  for (const [key, item] of Object.entries(value)) {
    if (topLevel && ['_id', '__v', 'createdAt', 'updatedAt', 'key'].includes(key)) continue;
    result[key] = referenceFields.has(key) && item && typeof item === 'object' && item._id
      ? item._id
      : editableData(item, key);
  }
  return result;
}

export default function AdminContentPage() {
  const [key, setKey] = useState('projects');
  const resource = RESOURCES.find((r) => r.key === key);
  const list = useApiResource(`${key}/admin/list?limit=100`);
  const [selected, setSelected] = useState('');
  const [form, setForm] = useState({});
  const [json, setJson] = useState('{\n  \n}');
  const [jsonMode, setJsonMode] = useState(false);
  const [notice, setNotice] = useState({ message: '', error: false });
  const [saving, setSaving] = useState(false);
  const useJson = resource.json || jsonMode;

  function reset() {
    setSelected('');
    setForm(resource.fields ? toForm(resource, {}) : {});
    setJson('{\n  \n}');
    setNotice({ message: '', error: false });
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(reset, [key]);

  async function selectItem(id) {
    setNotice({ message: '', error: false });
    try {
      const { data } = await requestApi(`${key}/admin/${id}`);
      setSelected(id);
      if (resource.fields) setForm(toForm(resource, data));
      setJson(JSON.stringify(editableData(data, '', true), null, 2));
    } catch (error) {
      setNotice({ message: error.message, error: true });
    }
  }

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setNotice({ message: '', error: false });
    try {
      let payload;
      if (useJson) {
        payload = JSON.parse(json);
        if (!payload || Array.isArray(payload) || typeof payload !== 'object') throw new Error('Content must be one JSON object.');
      } else payload = toPayload(resource, form, !selected);
      const { data } = await requestApi(selected ? `${key}/${selected}` : key, {
        method: selected ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      setSelected(data._id || '');
      if (resource.fields) setForm(toForm(resource, data));
      setJson(JSON.stringify(editableData(data, '', true), null, 2));
      setNotice({ message: 'Saved. The backend validated every field.', error: false });
      announceContentUpdated();
    } catch (error) {
      setNotice({ message: error instanceof SyntaxError ? `Invalid JSON: ${error.message}` : error.message, error: true });
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!selected || !window.confirm('Delete this item? This cannot be undone.')) return;
    try {
      await requestApi(`${key}/${selected}`, { method: 'DELETE' });
      reset();
      setNotice({ message: 'Item deleted.', error: false });
      announceContentUpdated();
    } catch (error) {
      setNotice({ message: error.message, error: true });
    }
  }

  const titleOf = (item) => item[resource.title] || item.title || item.name || item._id;

  return (
    <section>
      <p className="eyebrow">Portfolio content</p>
      <h1 className="mt-2 font-heading text-4xl font-bold uppercase sm:text-5xl">Manage <span className="text-ember">content.</span></h1>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-muted">Add, edit, publish and delete everything shown on the public website. Changes appear on the site immediately after saving.</p>
      <div role="tablist" aria-label="Content type" className="mt-6 flex flex-wrap gap-2">
        {RESOURCES.map((r) => (
          <button key={r.key} role="tab" aria-selected={r.key === key} type="button" onClick={() => setKey(r.key)} className={`rounded-full border px-4 py-2 text-sm transition ${r.key === key ? 'border-ember bg-ember/15 text-flame' : 'border-line text-muted hover:border-ember hover:text-white'}`}>{r.label}</button>
        ))}
      </div>
      <div className="mt-6 grid gap-5 xl:grid-cols-[.6fr_1.4fr]">
        <section className="rounded-2xl border border-line bg-panel p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-heading text-2xl uppercase">{resource.label}</h2>
            <button type="button" className="rounded-full border border-line px-4 py-2 text-xs hover:border-ember" onClick={reset}>New</button>
          </div>
          <ApiState loading={list.loading} error={list.error} empty={list.data?.length === 0 && 'Nothing here yet. Use the form to add the first item.'}>
            <div className="mt-4 max-h-[40rem] space-y-2 overflow-auto">
              {(list.data || []).map((item) => (
                <button key={item._id} type="button" onClick={() => selectItem(item._id)} className={`block w-full rounded-xl border p-3 text-left text-sm ${selected === item._id ? 'border-ember bg-ember/5' : 'border-line hover:border-line/70'}`}>
                  <span className="block truncate">{titleOf(item)}</span>
                  <span className="mt-1 block truncate text-xs text-muted">{item[resource.subtitle] || ''}{item.isVisible === false ? ' · hidden' : ''}</span>
                </button>
              ))}
            </div>
          </ApiState>
        </section>
        <form className="rounded-2xl border border-line bg-panel p-5 sm:p-7" onSubmit={save}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="eyebrow">{selected ? 'Editing item' : 'Create new item'}</p>
            {resource.fields && <button type="button" onClick={() => setJsonMode((v) => !v)} className="text-xs text-muted hover:text-white">{jsonMode ? 'Use form' : 'Advanced: edit JSON'}</button>}
          </div>
          <div className="mt-5">
            {useJson
              ? <textarea aria-label="Content JSON" spellCheck="false" value={json} onChange={(e) => setJson(e.target.value)} rows={26} className={`${inputClass} font-mono text-xs leading-6`} />
              : <ResourceForm resource={resource} form={form} setForm={setForm} />}
          </div>
          <SaveStatus {...notice} />
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="submit" className="accent-button" disabled={saving || list.loading}>{saving ? 'Saving…' : selected ? 'Update' : 'Create'}</button>
            {selected && <button type="button" onClick={remove} className="rounded-full border border-red-500/40 px-5 py-3 text-sm text-red-300 hover:bg-red-500/10">Delete</button>}
          </div>
        </form>
      </div>
    </section>
  );
}
