import { useState } from 'react';
import ApiState from '../../components/ApiState.jsx';
import SaveStatus from '../../components/admin/SaveStatus.jsx';
import { announceContentUpdated, requestApi } from '../../api/client.js';
import useApiResource from '../../hooks/useApiResource.js';
import { formatDate } from '../../utils/format.js';

const FILTERS = ['', 'new', 'read', 'replied', 'archived'];

export default function AdminMessagesPage() {
  const [status, setStatus] = useState('');
  const [open, setOpen] = useState(null);
  const [notice, setNotice] = useState({ message: '', error: false });
  const list = useApiResource(`contact/messages?limit=50${status ? `&status=${status}` : ''}`);

  async function view(id) {
    try {
      const { data } = await requestApi(`contact/messages/${id}`);
      setOpen(data);
      if (data.status === 'new') await changeStatus(id, 'read', false);
    } catch (e) { setNotice({ message: e.message, error: true }); }
  }
  async function changeStatus(id, next, show = true) {
    try {
      await requestApi(`contact/messages/${id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: next }) });
      setOpen((m) => (m && m._id === id ? { ...m, status: next } : m));
      if (show) setNotice({ message: `Marked as ${next}.`, error: false });
      announceContentUpdated();
    } catch (e) { setNotice({ message: e.message, error: true }); }
  }
  async function remove(id) {
    if (!window.confirm('Delete this message permanently?')) return;
    try {
      await requestApi(`contact/messages/${id}`, { method: 'DELETE' });
      setOpen(null);
      setNotice({ message: 'Message deleted.', error: false });
      announceContentUpdated();
    } catch (e) { setNotice({ message: e.message, error: true }); }
  }

  return (
    <section>
      <p className="eyebrow">Inbox</p>
      <h1 className="mt-2 font-heading text-4xl font-bold uppercase sm:text-5xl">Contact <span className="text-ember">messages.</span></h1>
      <div role="group" aria-label="Filter by status" className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => <button key={f || 'all'} type="button" aria-pressed={status === f} onClick={() => { setStatus(f); setOpen(null); }} className={`rounded-full border px-4 py-2 text-sm capitalize ${status === f ? 'border-ember bg-ember/15 text-flame' : 'border-line text-muted hover:border-ember'}`}>{f || 'All'}</button>)}
      </div>
      <SaveStatus {...notice} />
      <div className="mt-6 grid gap-5 xl:grid-cols-[.8fr_1.2fr]">
        <div className="rounded-2xl border border-line bg-panel p-5">
          <ApiState loading={list.loading} error={list.error} empty={list.data?.length === 0 && 'No messages.'}>
            <div className="max-h-[36rem] space-y-2 overflow-auto">
              {(list.data || []).map((m) => (
                <button key={m._id} type="button" onClick={() => view(m._id)} className={`block w-full rounded-xl border p-3 text-left text-sm ${open?._id === m._id ? 'border-ember bg-ember/5' : 'border-line'}`}>
                  <span className="flex justify-between gap-2"><span className={`truncate ${m.status === 'new' ? 'font-semibold text-white' : ''}`}>{m.subject || 'No subject'}</span><span className="shrink-0 text-xs text-muted">{m.status}</span></span>
                  <span className="mt-1 block truncate text-xs text-muted">{m.name} · {formatDate(m.createdAt)}</span>
                </button>
              ))}
            </div>
          </ApiState>
        </div>
        <article className="rounded-2xl border border-line bg-panel p-5 sm:p-7">
          {open ? (
            <>
              <p className="eyebrow">{formatDate(open.createdAt, { dateStyle: 'medium', timeStyle: 'short' })} · {open.status}</p>
              <h2 className="mt-2 font-heading text-2xl uppercase">{open.subject || 'No subject'}</h2>
              <p className="mt-1 text-sm text-muted">{open.name} · <a className="text-flame" href={`mailto:${open.email}`}>{open.email}</a></p>
              <p className="mt-5 whitespace-pre-wrap text-sm leading-7">{open.message}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button type="button" className="rounded-full border border-line px-4 py-2 text-sm hover:border-ember" onClick={() => changeStatus(open._id, 'read')}>Mark as read</button>
                <button type="button" className="rounded-full border border-line px-4 py-2 text-sm hover:border-ember" onClick={() => changeStatus(open._id, 'archived')}>Archive</button>
                <button type="button" className="rounded-full border border-red-500/40 px-4 py-2 text-sm text-red-300 hover:bg-red-500/10" onClick={() => remove(open._id)}>Delete</button>
              </div>
            </>
          ) : <p className="text-sm text-muted">Select a message to read it.</p>}
        </article>
      </div>
    </section>
  );
}
