import { useEffect, useState } from 'react';
import AdminField from './AdminField.jsx';
import SaveStatus from './SaveStatus.jsx';
import { announceContentUpdated, requestApi } from '../../api/client.js';
import useApiResource from '../../hooks/useApiResource.js';

const blank = {
  siteName: '', titleTemplate: '%s', siteUrl: '', metaTitle: '', metaDescription: '',
  ogTitle: '', ogDescription: '', ogImage: '', twitterHandle: '',
};

export default function SeoSettings() {
  const resource = useApiResource('seo');
  const [form, setForm] = useState(blank);
  const [notice, setNotice] = useState({ message: '', error: false });

  useEffect(() => {
    if (resource.data?.global) {
      const { jsonLd, ...settings } = resource.data.global;
      setForm({ ...blank, ...settings });
    }
  }, [resource.data]);

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function save(event) {
    event.preventDefault();
    setNotice({ message: '', error: false });
    const payload = { ...form };
    if (!payload.twitterHandle) delete payload.twitterHandle;
    try {
      await requestApi('seo/global', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      setNotice({ message: 'Search and social metadata saved.', error: false });
      announceContentUpdated();
    } catch (error) {
      setNotice({ message: error.message, error: true });
    }
  }

  return (
    <section className="rounded-2xl border border-line bg-panel p-5 sm:p-7">
      <p className="eyebrow">Search visibility</p>
      <h2 className="mt-2 font-heading text-3xl uppercase">SEO &amp; social preview</h2>
      {resource.loading && <p className="mt-5 text-sm text-muted">Loading SEO settings…</p>}
      {resource.error && <p role="alert" className="mt-5 text-sm text-red-300">Could not load SEO settings: {resource.error}</p>}
      <form className="mt-6 grid gap-5 md:grid-cols-2" onSubmit={save}>
        <AdminField label="SEO site name" value={form.siteName} onChange={(value) => update('siteName', value)} maxLength={100} />
        <AdminField label="Page title template (must include %s)" value={form.titleTemplate} onChange={(value) => update('titleTemplate', value)} maxLength={100} required />
        <AdminField label="Canonical site URL" value={form.siteUrl} onChange={(value) => update('siteUrl', value)} placeholder="https://yourdomain.com" />
        <AdminField label="Default meta title" value={form.metaTitle} onChange={(value) => update('metaTitle', value)} maxLength={70} />
        <label className="block text-sm text-muted md:col-span-2">Default meta description
          <textarea value={form.metaDescription} onChange={(event) => update('metaDescription', event.target.value)} maxLength={200} rows={3} className="mt-2 w-full rounded-xl border border-line bg-ink px-4 py-3 text-sm text-white outline-none focus:border-ember" />
        </label>
        <AdminField label="Open Graph title" value={form.ogTitle} onChange={(value) => update('ogTitle', value)} maxLength={95} />
        <AdminField label="Open Graph image URL" value={form.ogImage} onChange={(value) => update('ogImage', value)} />
        <label className="block text-sm text-muted md:col-span-2">Open Graph description
          <textarea value={form.ogDescription} onChange={(event) => update('ogDescription', event.target.value)} maxLength={200} rows={3} className="mt-2 w-full rounded-xl border border-line bg-ink px-4 py-3 text-sm text-white outline-none focus:border-ember" />
        </label>
        <AdminField label="X / Twitter handle" value={form.twitterHandle} onChange={(value) => update('twitterHandle', value)} placeholder="@yourhandle" maxLength={16} />
        <div className="md:col-span-2">
          <button type="submit" className="accent-button" disabled={resource.loading}>Save SEO settings</button>
          <SaveStatus {...notice} />
        </div>
      </form>
    </section>
  );
}
