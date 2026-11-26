import PageHero from '../components/hero/PageHero.jsx';
import { SkillsSection } from '../components/home/CareerSections.jsx';
import useSeo from '../hooks/useSeo.js';

export default function SkillsPage({ site }) {
  useSeo({ title: 'Skills | Sohag Gazi Khan', description: 'Technical skills across full-stack development, DevOps, cybersecurity and SEO.', path: '/skills' });
  return (
    <div className="min-h-screen pb-16">
      <PageHero site={site} eyebrow="Technical expertise" title="Skills" highlight="& tools." description="Technologies and areas I work with across engineering, security and search." />
      <SkillsSection order={1} showHeading={false} emptyMessage="No skills have been added yet." />
    </div>
  );
}
