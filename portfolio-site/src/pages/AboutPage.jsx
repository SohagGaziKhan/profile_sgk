import { AboutSection, IntroSection } from '../components/home/AboutSections.jsx';
import { CertificationsSection, EducationSection, ExperienceSection, SkillsSection } from '../components/home/CareerSections.jsx';
import { SocialSection } from '../components/home/ContentSections.jsx';
import PageHero from '../components/hero/PageHero.jsx';
import useSeo from '../hooks/useSeo.js';

/** Standalone /about page: the same data-driven sections as the homepage, stacked. */
export default function AboutPage({ profile, site }) {
  useSeo({ title: 'About | Sohag Gazi Khan', description: profile.data?.headline || 'About Sohag Gazi Khan', path: '/about' });
  return (
    <div className="flex flex-col">
      <PageHero site={site} eyebrow="A little about me" title="The person" highlight="behind the work." description={profile.data?.headline || profile.data?.introduction} />
      <IntroSection profile={profile} order={1} />
      <AboutSection profile={profile} order={2} />
      <ExperienceSection order={3} />
      <SkillsSection order={4} />
      <EducationSection order={5} />
      <CertificationsSection order={6} />
      <SocialSection order={7} />
    </div>
  );
}
