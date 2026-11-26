import { useEffect, useState } from 'react';
import { announceContentUpdated, requestApi } from '../../api/client.js';
import useApiResource from '../../hooks/useApiResource.js';
import AdminField, { inputClass } from './AdminField.jsx';
import SaveStatus from './SaveStatus.jsx';

const blank = { email: '', phone: '', address: '', mapUrl: '', availability: '', showEmail: true, showPhone: false };

export default function ContactSettings() {
  const resource = useApiResource('contact/info/admin');
  const [form, setForm] = useState(blank);
  const [notice, setNotice] = useState({ message: '', error: false });

  useEffect(() => {
    if (resource.data) setForm({ ...blank, ...resource.data });
  }, [resource.data]);

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function save(event) {
    event.preventDefault();
    setNotice({ message: '', error: false });
    try {
      await requestApi('contact/info', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      setNotice({ message: 'Contact details saved.', error: false });
      announceContentUpdated();
    } catch (error) {
      setNotice({ message: error.message, error: true });
    }
  }

  return (
    <section className="rounded-2xl border border-line bg-panel p-5 sm:p-7">
      <p className="eyebrow">Public contact</p>
      <h2 className="mt-2 font-heading text-3xl uppercase">Contact details</h2>
      {resource.loading && <p className="mt-5 text-sm text-muted">Loading contact settings…</p>}
      {resource.error && <p role="alert" className="mt-5 text-sm text-red-300">Could not load contact settings: {resource.error}</p>}
      <form className="mt-6 grid gap-5 md:grid-cols-2" onSubmit={save}>
        <AdminField label="Email" type="email" value={form.email} onChange={(value) => update('email', value)} />
        <AdminField label="Phone" value={form.phone} onChange={(value) => update('phone', value)} />
        <AdminField label="Address" value={form.address} onChange={(value) => update('address', value)} maxLength={300} />
        <AdminField label="Map URL" value={form.mapUrl} onChange={(value) => update('mapUrl', value)} />
        <AdminField label="Availability message" value={form.availability} onChange={(value) => update('availability', value)} maxLength={200} />
        <div className="flex flex-wrap items-center gap-5">
          <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={form.showEmail} onChange={(event) => update('showEmail', event.target.checked)} /> Show email</label>
          <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={form.showPhone} onChange={(event) => update('showPhone', event.target.checked)} /> Show phone</label>
        </div>
        <div className="md:col-span-2">
          <button type="submit" className="accent-button" disabled={resource.loading}>Save contact settings</button>
          <SaveStatus {...notice} />
        </div>
      </form>
    </section>
  );
}
