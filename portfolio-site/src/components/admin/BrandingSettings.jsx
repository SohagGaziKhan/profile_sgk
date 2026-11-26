import { useEffect, useState } from 'react';
import { announceContentUpdated, requestApi, resolveAssetUrl } from '../../api/client.js';
import useApiResource from '../../hooks/useApiResource.js';
import AdminField, { inputClass } from './AdminField.jsx';
import SaveStatus from './SaveStatus.jsx';

const defaultHero = { enabled: true, intensity: 'medium', cameraMovement: 'subtle', particles: true, respectReducedMotion: true };
const blankSettings = { siteName: '', tagline: '', logo: '', defaultLanguage: 'en', hero3d: defaultHero };

export default function BrandingSettings() {
  const resource = useApiResource('admin/settings/site');
  const [form, setForm] = useState(blankSettings);
  const [notice, setNotice] = useState({ message: '', error: false });
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (resource.data) setForm({ ...blankSettings, ...resource.data, hero3d: { ...defaultHero, ...(resource.data.hero3d || {}) } });
  }, [resource.data]);

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function uploadLogo(file) {
    if (!file) return;
    setUploading(true);
    setNotice({ message: '', error: false });
    try {
      const payload = new FormData();
      payload.append('file', file);
      payload.append('kind', 'image');
      payload.append('altText', `${form.siteName || 'Portfolio'} logo`);
      payload.append('title', `${form.siteName || 'Portfolio'} logo`);
      const { data } = await requestApi('media/upload', { method: 'POST', body: payload });
      update('logo', data.url);
      setNotice({ message: 'Logo uploaded. Save branding to publish it.', error: false });
    } catch (error) {
      setNotice({ message: error.message, error: true });
    } finally {
      setUploading(false);
    }
  }

  async function save(event) {
    event.preventDefault();
    setNotice({ message: '', error: false });
    try {
      const { data } = await requestApi('admin/settings/site', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      setForm({ ...blankSettings, ...data, hero3d: { ...defaultHero, ...(data.hero3d || {}) } });
      setNotice({ message: 'Branding settings saved.', error: false });
      announceContentUpdated();
    } catch (error) {
      setNotice({ message: error.message, error: true });
    }
  }

  return (
    <section className="rounded-2xl border border-line bg-panel p-5 sm:p-7">
      <div>
        <p className="eyebrow">Brand identity</p>
        <h2 className="mt-2 font-heading text-3xl uppercase">Site name &amp; logo</h2>
        <p className="mt-2 text-sm text-muted">The logo and name appear in your public navigation and browser title.</p>
      </div>
      {resource.loading && <p className="mt-6 text-sm text-muted">Loading branding…</p>}
      {resource.error && <p role="alert" className="mt-6 text-sm text-red-300">Could not load branding: {resource.error}</p>}
      <form className="mt-6 grid gap-5 md:grid-cols-2" onSubmit={save}>
        <AdminField label="Website name" value={form.siteName} required onChange={(value) => update('siteName', value)} maxLength={100} />
        <AdminField label="Tagline" value={form.tagline} onChange={(value) => update('tagline', value)} maxLength={200} />
        <AdminField label="Logo URL" value={form.logo} onChange={(value) => update('logo', value)} placeholder="Upload an image or paste an image URL" />
        <label className="block text-sm text-muted">
          Upload logo
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className={`${inputClass} file:mr-3 file:rounded-lg file:border-0 file:bg-ember file:px-3 file:py-2 file:text-xs file:font-bold file:text-ink`} onChange={(event) => uploadLogo(event.target.files?.[0])} />
          {uploading && <span className="mt-2 block text-xs text-flame">Uploading image…</span>}
        </label>
        <AdminField label="Default language" value={form.defaultLanguage} onChange={(value) => update('defaultLanguage', value)} placeholder="en" maxLength={5} />
        {form.logo && <img src={resolveAssetUrl(form.logo)} alt="Logo preview" className="h-16 w-16 rounded-lg border border-line bg-ink object-contain p-2" />}
        <fieldset className="grid gap-4 rounded-xl border border-line p-4 md:col-span-2 md:grid-cols-2">
          <legend className="px-2 text-sm text-flame">3D hero</legend>
          <label className="flex items-center gap-3 text-sm text-muted"><input type="checkbox" checked={form.hero3d.enabled} onChange={(e) => setForm((f) => ({ ...f, hero3d: { ...f.hero3d, enabled: e.target.checked } }))} /> Show the 3D scene</label>
          <label className="flex items-center gap-3 text-sm text-muted"><input type="checkbox" checked={form.hero3d.particles} onChange={(e) => setForm((f) => ({ ...f, hero3d: { ...f.hero3d, particles: e.target.checked } }))} /> Particles</label>
          <label className="block text-sm text-muted">Animation intensity
            <select value={form.hero3d.intensity} onChange={(e) => setForm((f) => ({ ...f, hero3d: { ...f.hero3d, intensity: e.target.value } }))} className={inputClass}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select>
          </label>
          <label className="block text-sm text-muted">Camera movement
            <select value={form.hero3d.cameraMovement} onChange={(e) => setForm((f) => ({ ...f, hero3d: { ...f.hero3d, cameraMovement: e.target.value } }))} className={inputClass}><option value="off">Off</option><option value="subtle">Subtle</option><option value="normal">Normal</option></select>
          </label>
          <label className="flex items-center gap-3 text-sm text-muted md:col-span-2"><input type="checkbox" checked={form.hero3d.respectReducedMotion} onChange={(e) => setForm((f) => ({ ...f, hero3d: { ...f.hero3d, respectReducedMotion: e.target.checked } }))} /> Respect the visitor's reduced-motion setting (recommended)</label>
        </fieldset>
        <div className="md:col-span-2">
          <button type="submit" className="accent-button" disabled={resource.loading || uploading}>Save branding</button>
          <SaveStatus {...notice} />
        </div>
      </form>
    </section>
  );
}
