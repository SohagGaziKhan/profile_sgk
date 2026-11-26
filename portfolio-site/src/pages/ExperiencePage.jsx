import PageHero from '../components/hero/PageHero.jsx';
import { ExperienceSection } from '../components/home/CareerSections.jsx';
import useSeo from '../hooks/useSeo.js';

export default function ExperiencePage({ site }) {
  useSeo({ title: 'Experience | Sohag Gazi Khan', description: 'Professional experience and work history.', path: '/experience' });
  return (
    <div className="min-h-screen pb-16">
      <PageHero site={site} eyebrow="The journey" title="Professional" highlight="experience." description="A timeline of roles, responsibilities and the work behind my experience." />
      <ExperienceSection order={1} showHeading={false} emptyMessage="No experience records have been added yet." />
    </div>
  );
}
