import { useMemo, useState } from 'react';
import useApiResource from '../../hooks/useApiResource.js';
import Reveal from '../common/Reveal.jsx';
import ProjectCard from '../ProjectCard.jsx';
import Section, { SectionMoreLink } from './Section.jsx';

/** Filterable project grid. Only categories that actually contain projects get a filter button. */
export function ProjectGrid({ items }) {
  const [category, setCategory] = useState('All');
  const categories = useMemo(() => ['All', ...new Set(items.map((p) => p.category).filter(Boolean))], [items]);
  const visible = category === 'All' ? items : items.filter((p) => p.category === category);
  return (
    <>
      {categories.length > 2 && (
        <div role="group" aria-label="Filter projects by category" className="mb-8 flex flex-wrap justify-center gap-2">
          {categories.map((name) => (
            <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)} className={`rounded-full border px-4 py-2 text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-flame ${category === name ? 'border-ember bg-ember/15 text-flame' : 'border-line text-muted hover:border-ember hover:text-white'}`}>
              {name === 'All' ? 'All projects' : name}
            </button>
          ))}
        </div>
      )}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((project, index) => <Reveal key={project._id || project.slug} delay={(index % 3) * 80} className="h-full"><ProjectCard project={project} /></Reveal>)}
      </div>
    </>
  );
}

export default function ProjectsSection({ order, section }) {
  const projects = useApiResource('projects?limit=100');
  if (projects.loading || (!projects.error && !projects.data?.length)) return null;
  const items = projects.data || [];
  const total = projects.meta?.total ?? items.length;
  return (
    <Section id="projects" order={order} eyebrow="Selected work" title={section?.title && section.title !== 'Projects' ? section.title : 'Featured'} highlight={section?.title && section.title !== 'Projects' ? '' : 'projects.'} description={section?.description}>
      {projects.error ? <p role="status" className="text-center text-sm text-orange-300">Could not load projects: {projects.error}</p> : <ProjectGrid items={items.slice(0, 6)} />}
      {!projects.error && total > 6 && <SectionMoreLink href="/projects" label={`View all ${total} projects`} />}
    </Section>
  );
}
