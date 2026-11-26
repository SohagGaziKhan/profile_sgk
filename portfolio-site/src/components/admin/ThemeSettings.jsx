import { useEffect, useState } from 'react';
import { announceContentUpdated, requestApi } from '../../api/client.js';
import useApiResource from '../../hooks/useApiResource.js';
import AdminField, { inputClass } from './AdminField.jsx';
import SaveStatus from './SaveStatus.jsx';
import { applyTheme } from '../../utils/theme.js';

const palette = [
  ['primary', 'Primary / link color'],
  ['secondary', 'Secondary accent'],
  ['accent', 'Accent color'],
  ['background', 'Page background'],
  ['surface', 'Surface color'],
  ['cardBackground', 'Card background'],
  ['text', 'Main text'],
  ['mutedText', 'Muted text'],
  ['border', 'Borders'],
  ['navbar', 'Navigation background'],
  ['footer', 'Footer background'],
  ['button', 'Button color'],
  ['buttonText', 'Button text color'],
];

export default function ThemeSettings() {
  const resource = useApiResource('theme/admin');
  const [form, setForm] = useState(null);
  const [notice, setNotice] = useState({ message: '', error: false });

  useEffect(() => {
    if (resource.data) {
      setForm({
        light: { ...resource.data.light },
        dark: { ...resource.data.dark },
        defaultMode: resource.data.defaultMode || 'dark',
        typography: { ...resource.data.typography },
      });
    }
  }, [resource.data]);

  function updateColor(mode, key, value) {
    setForm((current) => ({ ...current, [mode]: { ...current[mode], [key]: value } }));
  }

  async function save(event) {
    event.preventDefault();
    setNotice({ message: '', error: false });
    try {
      const { data } = await requestApi('theme', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      setForm((current) => ({ ...current, ...data, typography: { ...current.typography, ...data.typography } }));
      applyTheme(data);
      setNotice({ message: `Theme saved (version ${data.version}).`, error: false });
      announceContentUpdated();
    } catch (error) {
      setNotice({ message: error.message, error: true });
    }
  }

  async function restoreDefaults() {
    if (!window.confirm('Restore the original portfolio colors and typography?')) return;
    setNotice({ message: '', error: false });
    try {
      const { data } = await requestApi('theme/restore-default', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });
      applyTheme(data);
      setForm({
        light: { ...data.light },
        dark: { ...data.dark },
        defaultMode: data.defaultMode,
        typography: { ...data.typography },
      });
      setNotice({ message: 'Default theme restored.', error: false });
      announceContentUpdated();
    } catch (error) {
      setNotice({ message: error.message, error: true });
    }
  }

  return (
    <section className="rounded-2xl border border-line bg-panel p-5 sm:p-7">
      <p className="eyebrow">Appearance</p>
      <h2 className="mt-2 font-heading text-3xl uppercase">Colors &amp; fonts</h2>
      <p className="mt-2 text-sm text-muted">Changes are validated and saved as a versioned theme. You can restore the defaults any time.</p>
      {resource.loading && <p className="mt-6 text-sm text-muted">Loading theme…</p>}
      {resource.error && <p role="alert" className="mt-6 text-sm text-red-300">Could not load theme: {resource.error}</p>}
      {form && (
        <form className="mt-6 space-y-8" onSubmit={save}>
          <label className="block max-w-sm text-sm text-muted">Default color mode
            <select value={form.defaultMode} onChange={(event) => setForm((current) => ({ ...current, defaultMode: event.target.value }))} className={inputClass}>
              <option value="dark">Dark</option><option value="light">Light</option><option value="system">Follow device</option>
            </select>
          </label>
          {['dark', 'light'].map((mode) => (
            <fieldset key={mode} className="rounded-xl border border-line p-4 sm:p-5">
              <legend className="px-2 font-heading text-xl uppercase">{mode} palette</legend>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {palette.map(([key, label]) => (
                  <AdminField key={key} label={label} value={form[mode][key]} onChange={(value) => updateColor(mode, key, value)} placeholder="#ff5a1f" />
                ))}
              </div>
            </fieldset>
          ))}
          <fieldset className="rounded-xl border border-line p-4 sm:p-5">
            <legend className="px-2 font-heading text-xl uppercase">Typography</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label="Body font family" value={form.typography.fontFamily} onChange={(value) => setForm((current) => ({ ...current, typography: { ...current.typography, fontFamily: value } }))} placeholder="Inter, sans-serif" />
              <AdminField label="Heading font family" value={form.typography.headingFontFamily} onChange={(value) => setForm((current) => ({ ...current, typography: { ...current.typography, headingFontFamily: value } }))} placeholder="Oswald, sans-serif" />
              <AdminField label="Base font size" value={form.typography.baseFontSize} onChange={(value) => setForm((current) => ({ ...current, typography: { ...current.typography, baseFontSize: value } }))} placeholder="16px" />
              <label className="block text-sm text-muted">Line height
                <input type="number" min="1" max="3" step="0.1" value={form.typography.lineHeight} onChange={(event) => setForm((current) => ({ ...current, typography: { ...current.typography, lineHeight: Number(event.target.value) } }))} className={inputClass} />
              </label>
            </div>
            <p className="mt-3 text-xs leading-5 text-muted">Use CSS color values such as #ff5a1f, rgb(255, 90, 31) or hsl(15, 100%, 56%). Font families accept safe CSS font names only.</p>
          </fieldset>
          <div className="flex flex-wrap gap-3">
            <button type="submit" className="accent-button" disabled={resource.loading}>Save appearance</button>
            <button type="button" className="rounded-full border border-line px-5 py-3 text-sm text-muted hover:border-ember hover:text-white" onClick={restoreDefaults}>Restore defaults</button>
          </div>
          <SaveStatus {...notice} />
        </form>
      )}
    </section>
  );
}
