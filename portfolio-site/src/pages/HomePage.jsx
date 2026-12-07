import Hero from '../components/hero/Hero.jsx';
import ContactSection from '../components/contact/ContactSection.jsx';
import { SkillsSection } from '../components/home/CareerSections.jsx';
import { GithubSection } from '../components/home/ActivitySections.jsx';
import { LatestBlogSection, ServicesSection } from '../components/home/ContentSections.jsx';
import { getSection, isSectionVisible } from '../utils/layout.js';
import useSeo from '../hooks/useSeo.js';

/**
 * Every section is rendered through the CMS layout: visibility and order come from the Admin Dashboard
 * (flex column + CSS `order`). A section that has no data renders nothing instead of a placeholder.
 */
export default function HomePage({ profile, site, layout, seo }) {
  const show = (key) => isSectionVisible(layout, key);
  const data = profile.data;
  const name = data?.fullName || site?.siteName || 'Sohag Gazi Khan';

  useSeo({
    title: seo?.fullTitle || seo?.metaTitle || `${name} | Full-Stack Developer, Cybersecurity & SEO`,
    description: seo?.metaDescription || data?.introduction || data?.headline || '',
    path: '/',
    jsonLd: data ? {
      '@context': 'https://schema.org', '@type': 'Person', name, jobTitle: data.identities?.join(', ') || data.headline || undefined,
      description: data.introduction || undefined, url: window.location.origin,
      sameAs: (data.socialLinks || []).map((s) => s.url).filter(Boolean),
    } : null,
  });

  return (
    <div className="flex flex-col">
      {show('hero') && <Hero profile={profile} site={site} order={10} section={getSection(layout, 'hero')} />}
      {show('services') && <ServicesSection order={20} />}
      {show('skills') && <SkillsSection order={30} itemLimit={100} />}
      {show('github') && <GithubSection order={40} profile={profile} />}
      {show('blog') && <LatestBlogSection order={50} />}
      {show('contact') && <ContactSection profile={profile} order={60} />}
    </div>
  );
}
