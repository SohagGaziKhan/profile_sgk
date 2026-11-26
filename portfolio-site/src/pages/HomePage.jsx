import Hero from '../components/hero/Hero.jsx';
import ContactSection from '../components/contact/ContactSection.jsx';
import { AboutSection, IntroSection } from '../components/home/AboutSections.jsx';
import { CertificationsSection, EducationSection, ExperienceSection, SkillsSection } from '../components/home/CareerSections.jsx';
import ProjectsSection from '../components/home/ProjectsSection.jsx';
import { CurrentWorkSection, GithubSection } from '../components/home/ActivitySections.jsx';
import { LatestBlogSection, ServicesSection, SocialSection } from '../components/home/ContentSections.jsx';
import { getSection, isSectionVisible, sectionOrder } from '../utils/layout.js';
import HomepageBlocks from '../components/home/HomepageBlocks.jsx';
import useSeo from '../hooks/useSeo.js';

/**
 * Every section is rendered through the CMS layout: visibility and order come from the Admin Dashboard
 * (flex column + CSS `order`). A section that has no data renders nothing instead of a placeholder.
 */
export default function HomePage({ profile, site, layout, seo }) {
  const show = (key) => isSectionVisible(layout, key);
  const order = (key, fallback) => sectionOrder(layout, key, fallback);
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
      {show('hero') && <Hero profile={profile} site={site} order={order('hero', 10)} section={getSection(layout, 'hero')} />}
      {show('intro') && <IntroSection profile={profile} order={order('intro', 20)} />}
      {show('about') && <AboutSection profile={profile} order={order('about', 30)} section={getSection(layout, 'about')} />}
      {show('experience') && <ExperienceSection order={order('experience', 40)} itemLimit={6} />}
      {show('skills') && <SkillsSection order={order('skills', 50)} itemLimit={6} />}
      {show('projects') && <ProjectsSection order={order('projects', 60)} section={getSection(layout, 'projects')} />}
      {show('currentWork') && <CurrentWorkSection order={order('currentWork', 70)} itemLimit={6} />}
      {show('github') && <GithubSection order={order('github', 80)} profile={profile} />}
      {show('education') && <EducationSection order={order('education', 90)} itemLimit={6} />}
      {show('certifications') && <CertificationsSection order={order('certifications', 100)} itemLimit={6} />}
      {show('services') && <ServicesSection order={order('services', 110)} />}
      {show('blog') && <LatestBlogSection order={order('blog', 120)} />}
      {show('social') && <SocialSection order={order('social', 130)} itemLimit={6} />}
      <HomepageBlocks blocks={layout?.homepageBlocks} />
      {show('contact') && <ContactSection profile={profile} order={order('contact', 140)} />}
    </div>
  );
}
