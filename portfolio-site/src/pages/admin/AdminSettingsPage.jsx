import { useState } from 'react';
import BrandingSettings from '../../components/admin/BrandingSettings.jsx';
import ContactSettings from '../../components/admin/ContactSettings.jsx';
import NavigationSettings from '../../components/admin/NavigationSettings.jsx';
import ProfileSettings from '../../components/admin/ProfileSettings.jsx';
import SeoSettings from '../../components/admin/SeoSettings.jsx';
import ThemeSettings from '../../components/admin/ThemeSettings.jsx';

const sections = [
  ['brand', 'Brand & logo'],
  ['profile', 'Photo & profile'],
  ['theme', 'Colors & fonts'],
  ['layout', 'Pages & navigation'],
  ['contact', 'Contact details'],
  ['seo', 'SEO'],
];

export default function AdminSettingsPage() {
  const [active, setActive] = useState('brand');

  return (
    <section>
      <p className="eyebrow">Customize your website</p>
      <h1 className="mt-2 font-heading text-4xl font-bold uppercase sm:text-5xl">Website <span className="text-ember">settings.</span></h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">Update your identity, profile photo, colors, typography, public navigation and contact information.</p>
      <div className="my-7 flex gap-2 overflow-x-auto border-b border-line pb-3">
        {sections.map(([key, label]) => (
          <button key={key} type="button" onClick={() => setActive(key)} className={`shrink-0 rounded-full px-4 py-2 text-sm transition ${active === key ? 'bg-ember text-ink' : 'border border-line text-muted hover:text-white'}`}>
            {label}
          </button>
        ))}
      </div>
      {active === 'brand' && <BrandingSettings />}
      {active === 'profile' && <ProfileSettings />}
      {active === 'theme' && <ThemeSettings />}
      {active === 'layout' && <NavigationSettings />}
      {active === 'contact' && <ContactSettings />}
      {active === 'seo' && <SeoSettings />}
    </section>
  );
}
