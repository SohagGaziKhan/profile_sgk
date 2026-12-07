import { AboutSection } from '../components/home/AboutSections.jsx';
import { EducationSection } from '../components/home/CareerSections.jsx';
import { SocialSection } from '../components/home/ContentSections.jsx';
import useSeo from '../hooks/useSeo.js';

/** About page contract: complete profile hero, verified education, then configured social accounts. */
export default function AboutPage({ profile, site }) {
  useSeo({ title: 'About | Sohag Gazi Khan', description: profile.data?.introduction || profile.data?.headline || 'About Sohag Gazi Khan', path: '/about' });
  return (
    <div className="flex flex-col">
      <AboutSection profile={profile} order={1} />
      <EducationSection order={2} />
      <SocialSection order={3} />
    </div>
  );
}
