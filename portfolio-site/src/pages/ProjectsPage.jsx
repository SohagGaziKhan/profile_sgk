import ApiState from '../components/ApiState.jsx';
import { ProjectGrid } from '../components/home/ProjectsSection.jsx';
import { CurrentWorkSection } from '../components/home/ActivitySections.jsx';
import useApiResource from '../hooks/useApiResource.js';
import useSeo from '../hooks/useSeo.js';
import PageHero from '../components/hero/PageHero.jsx';

export default function ProjectsPage({ site }) {
  useSeo({ title: 'Projects | Sohag Gazi Khan', description: 'Full-stack, DevOps, security and SEO projects.', path: '/projects' });
  const projects = useApiResource('projects?limit=100');
  return (
    <div className="min-h-screen pb-20">
      <PageHero site={site} eyebrow="Portfolio" title="All" highlight="projects." description="A selection of things I have designed, built and learned from." />
      <div className="page-gutter pt-16 sm:pt-20">
        <ApiState loading={projects.loading} error={projects.error} empty={projects.data?.length === 0 && 'No published projects yet.'}>
        <ProjectGrid items={projects.data || []} />
        </ApiState>
      </div>
      <CurrentWorkSection order={1} />
    </div>
  );
}
