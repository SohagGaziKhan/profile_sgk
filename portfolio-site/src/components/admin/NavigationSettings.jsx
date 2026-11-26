import { useEffect, useState } from 'react';
import { announceContentUpdated, requestApi } from '../../api/client.js';
import useApiResource from '../../hooks/useApiResource.js';
import AdminField from './AdminField.jsx';
import SaveStatus from './SaveStatus.jsx';

export default function NavigationSettings() {
  const resource = useApiResource('layout/admin');
  const [navigation, setNavigation] = useState([]);
  const [sections, setSections] = useState([]);
  const [footer, setFooter] = useState({ text: '', showSocialLinks: true, links: [] });
  const [footerLinksJson, setFooterLinksJson] = useState('[]');
  const [blocksJson, setBlocksJson] = useState('[]');
  const [notice, setNotice] = useState({ message: '', error: false });

  useEffect(() => {
    if (resource.data?.navigation) setNavigation(resource.data.navigation.map((item) => ({ ...item })));
    if (resource.data?.sections) setSections(resource.data.sections.map((item) => ({ ...item })));
    if (resource.data?.footer) {
      setFooter({ ...resource.data.footer });
      setFooterLinksJson(JSON.stringify(resource.data.footer.links || [], null, 2));
    }
    if (resource.data?.homepageBlocks) setBlocksJson(JSON.stringify(resource.data.homepageBlocks, null, 2));
  }, [resource.data]);

  function update(index, key, value) {
    setNavigation((items) => items.map((item, current) => current === index ? { ...item, [key]: value } : item));
  }

  function addLink() {
    setNavigation((items) => [...items, { label: 'New link', href: '#home', order: (items.length + 1) * 10, visible: true, openInNewTab: false }]);
  }

  function updateSection(index, key, value) {
    setSections((items) => items.map((item, current) => current === index ? { ...item, [key]: value } : item));
  }

  async function save(event) {
    event.preventDefault();
    setNotice({ message: '', error: false });
    try {
      const homepageBlocks = JSON.parse(blocksJson);
      const links = JSON.parse(footerLinksJson);
      if (!Array.isArray(homepageBlocks) || !Array.isArray(links)) throw new Error('Homepage blocks and footer links must be JSON arrays.');
      await requestApi('layout', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ navigation, sections, homepageBlocks, footer: { ...footer, links } }),
      });
      setNotice({ message: 'Navigation saved.', error: false });
      announceContentUpdated();
    } catch (error) {
      setNotice({ message: error instanceof SyntaxError ? `Invalid JSON: ${error.message}` : error.message, error: true });
    }
  }

  return (
    <section className="rounded-2xl border border-line bg-panel p-5 sm:p-7">
      <p className="eyebrow">Site layout</p>
      <h2 className="mt-2 font-heading text-3xl uppercase">Navigation links</h2>
      <p className="mt-2 text-sm leading-6 text-muted">Reorder links with the order number. Use #home, #about, #services, #blog or #contact for portfolio pages.</p>
      {resource.loading && <p className="mt-5 text-sm text-muted">Loading navigation…</p>}
      {resource.error && <p role="alert" className="mt-5 text-sm text-red-300">Could not load navigation: {resource.error}</p>}
      <form className="mt-6 space-y-4" onSubmit={save}>
        <h3 className="font-heading text-xl uppercase">Page sections</h3>
        <p className="mb-4 text-xs text-muted">Change section titles, visibility, order and supported layout.</p>
        {sections.map((section, index) => (
          <fieldset key={section.key} className="grid gap-3 rounded-xl border border-line p-4 md:grid-cols-[1fr_100px_1fr_100px_auto] md:items-end">
            <AdminField label={`${section.key} title`} value={section.title} onChange={(value) => updateSection(index, 'title', value)} maxLength={120} required />
            <AdminField label="Order" type="number" value={section.order} onChange={(value) => updateSection(index, 'order', Number(value))} />
            <label className="block text-sm text-muted">Layout
              <select value={section.layout} onChange={(event) => updateSection(index, 'layout', event.target.value)} className="mt-2 w-full rounded-xl border border-line bg-ink px-3 py-3 text-sm text-white">
                {(resource.data?.availableSections?.[section.key] || [section.layout]).map((layout) => <option key={layout} value={layout}>{layout}</option>)}
              </select>
            </label>
            <AdminField label="Items to show" type="number" value={section.itemLimit || 6} onChange={(value) => updateSection(index, 'itemLimit', Number(value))} />
            <label className="flex items-center gap-2 pb-3 text-xs text-muted"><input type="checkbox" checked={section.visible} onChange={(event) => updateSection(index, 'visible', event.target.checked)} /> Visible</label>
          </fieldset>
        ))}
        <h3 className="pt-6 font-heading text-xl uppercase">Navigation links</h3>
        {navigation.map((item, index) => (
          <fieldset key={`${item.label}-${index}`} className="grid gap-3 rounded-xl border border-line p-4 md:grid-cols-[1fr_1.5fr_100px_auto_auto_auto] md:items-end">
            <AdminField label="Label" value={item.label} onChange={(value) => update(index, 'label', value)} maxLength={40} required />
            <AdminField label="Link target" value={item.href} onChange={(value) => update(index, 'href', value)} placeholder="#home or https://…" required />
            <AdminField label="Order" type="number" value={item.order} onChange={(value) => update(index, 'order', Number(value))} />
            <label className="flex items-center gap-2 pb-3 text-xs text-muted"><input type="checkbox" checked={item.visible} onChange={(event) => update(index, 'visible', event.target.checked)} /> Visible</label>
            <label className="flex items-center gap-2 pb-3 text-xs text-muted"><input type="checkbox" checked={item.openInNewTab} onChange={(event) => update(index, 'openInNewTab', event.target.checked)} /> New tab</label>
            <button type="button" className="pb-3 text-sm text-red-300 hover:text-red-200" onClick={() => setNavigation((items) => items.filter((_, current) => current !== index))}>Remove</button>
          </fieldset>
        ))}
        <h3 className="pt-6 font-heading text-xl uppercase">Footer</h3>
        <AdminField label="Footer text" value={footer.text} onChange={(value) => setFooter((current) => ({ ...current, text: value }))} maxLength={300} />
        <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={footer.showSocialLinks} onChange={(event) => setFooter((current) => ({ ...current, showSocialLinks: event.target.checked }))} /> Show social links</label>
        <label className="block text-sm text-muted">Footer links JSON
          <span className="mt-1 block text-xs text-muted">Array of {"{ label, href }"} objects.</span>
          <textarea value={footerLinksJson} onChange={(event) => setFooterLinksJson(event.target.value)} rows={4} className="mt-2 w-full rounded-xl border border-line bg-ink px-4 py-3 font-mono text-xs text-white outline-none focus:border-ember" />
        </label>
        <h3 className="pt-6 font-heading text-xl uppercase">Custom homepage blocks</h3>
        <p className="text-xs leading-5 text-muted">Each block requires a unique id, type, order and visible flag. Types: text, image, cta, quote, stats.</p>
        <label className="block text-sm text-muted">Blocks JSON
          <textarea value={blocksJson} onChange={(event) => setBlocksJson(event.target.value)} rows={10} className="mt-2 w-full rounded-xl border border-line bg-ink px-4 py-3 font-mono text-xs text-white outline-none focus:border-ember" />
        </label>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="rounded-full border border-line px-5 py-3 text-sm hover:border-ember" onClick={addLink} disabled={navigation.length >= 20}>Add link</button>
          <button type="submit" className="accent-button" disabled={resource.loading}>Save navigation</button>
        </div>
        <SaveStatus {...notice} />
      </form>
    </section>
  );
}
