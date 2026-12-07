import { useMemo, useState } from 'react';
import ApiState from '../components/ApiState.jsx';
import ProjectCard from '../components/ProjectCard.jsx';
import Reveal from '../components/common/Reveal.jsx';
import useApiResource from '../hooks/useApiResource.js';
import useSeo from '../hooks/useSeo.js';
import { resolveAssetUrl } from '../api/client.js';
import { STATUS_LABELS, techName } from '../utils/format.js';

const PAGE_SIZE = 6;

/** Experience is the project showcase: latest featured project, then searchable project portfolio. */
export default function ExperiencePage() {
  useSeo({ title: 'Experience & Projects | Sohag Gazi Khan', description: 'Project showcase and selected engineering work.', path: '/experience' });
  const projects = useApiResource('projects?limit=100&sort=-createdAt');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('latest');
  const [page, setPage] = useState(1);
  const items = projects.data || [];
  const latest = useMemo(() => items.find((item) => item.isFeatured) || items[0], [items]);
  const categories = useMemo(() => ['All', ...new Set(items.map((item) => item.category).filter(Boolean))], [items]);
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const result = items.filter((item) => {
      const matchesCategory = category === 'All' || item.category === category;
      const haystack = [item.title, item.shortDescription, item.category, ...(item.technologies || []).map(techName)].join(' ').toLowerCase();
      return matchesCategory && (!term || haystack.includes(term));
    });
    return [...result].sort((a, b) => sort === 'alphabetical' ? a.title.localeCompare(b.title) : new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }, [category, items, query, sort]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const heroGalleryImage = latest?.gallery?.[0]?.url || latest?.gallery?.[0] || '';
  const heroImage = resolveAssetUrl(latest?.featuredImage || heroGalleryImage);
  const heroDemo = resolveAssetUrl(latest?.liveDemoUrl);
  const heroGithub = resolveAssetUrl(latest?.githubUrl);

  return (
    <div className="min-h-screen pb-20">
      <section className="relative overflow-hidden border-b border-ember/20 bg-[radial-gradient(ellipse_at_75%_50%,rgba(59,130,246,.16),transparent_55%)] py-16 sm:py-20">
        <div className="page-gutter relative z-10">
          <p className="eyebrow mb-4">Latest featured project</p>
          <ApiState loading={projects.loading} error={projects.error} empty={!latest && 'Add a published project from Admin → Portfolio content.'}>
            {latest && <div className="grid items-center gap-8 lg:grid-cols-[1fr_.9fr]">
              <div>
                <h1 className="font-heading text-5xl font-bold uppercase leading-[.94] sm:text-7xl">{latest.title}</h1>
                <p className="mt-5 max-w-2xl text-base leading-7 text-muted sm:text-lg">{latest.shortDescription}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {latest.category && <span className="rounded-full border border-ember/40 px-3 py-1 text-xs text-flame">{latest.category}</span>}
                  {latest.projectStatus && <span className="rounded-full border border-line px-3 py-1 text-xs text-muted">{STATUS_LABELS[latest.projectStatus] || latest.projectStatus}</span>}
                  {(latest.technologies || []).slice(0, 5).map((technology) => <span key={techName(technology)} className="rounded-full border border-line px-3 py-1 text-xs text-muted">{techName(technology)}</span>)}
                </div>
                <div className="mt-7 flex flex-wrap gap-3">
                  <a href={`/projects/${latest.slug}`} className="accent-button">View project <span aria-hidden="true" className="ml-2">↗</span></a>
                  {heroDemo && <a href={heroDemo} target="_blank" rel="noreferrer noopener" className="rounded-full border border-line px-6 py-3 text-sm font-semibold hover:border-ember">Live demo</a>}
                  {heroGithub && <a href={heroGithub} target="_blank" rel="noreferrer noopener" className="rounded-full border border-line px-6 py-3 text-sm font-semibold hover:border-ember">GitHub</a>}
                </div>
              </div>
              <div className="overflow-hidden rounded-2xl border border-line bg-panel">
                {heroImage ? <img src={heroImage} alt={`${latest.title} preview`} className="aspect-[16/10] w-full object-cover" /> : <div className="grid aspect-[16/10] place-items-center bg-gradient-to-br from-[#071a36] via-[#123b72] to-ember font-heading text-3xl uppercase text-white">{latest.category || 'Project'}</div>}
              </div>
            </div>}
          </ApiState>
        </div>
      </section>
      <section className="page-gutter pt-16 sm:pt-20" aria-labelledby="all-projects-heading">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div><p className="eyebrow">Project portfolio</p><h2 id="all-projects-heading" className="section-title mt-2">All <span className="text-ember">projects.</span></h2></div>
          <div className="flex flex-wrap gap-3">
            <label className="sr-only" htmlFor="project-search">Search projects</label>
            <input id="project-search" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Search projects" className="rounded-full border border-line bg-panel px-4 py-2 text-sm outline-none focus:border-ember" />
            <label className="sr-only" htmlFor="project-sort">Sort projects</label>
            <select id="project-sort" value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }} className="rounded-full border border-line bg-panel px-4 py-2 text-sm outline-none focus:border-ember"><option value="latest">Latest</option><option value="alphabetical">A–Z</option></select>
          </div>
        </div>
        {categories.length > 1 && <div className="mt-7 flex flex-wrap gap-2" role="group" aria-label="Filter projects by category">{categories.map((item) => <button key={item} type="button" aria-pressed={category === item} onClick={() => { setCategory(item); setPage(1); }} className={`rounded-full border px-4 py-2 text-sm ${category === item ? 'border-ember bg-ember/15 text-flame' : 'border-line text-muted hover:border-ember hover:text-white'}`}>{item}</button>)}</div>}
        <ApiState loading={projects.loading} error={projects.error} empty={!projects.loading && !projects.error && !visible.length && 'No projects match your search.'}>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{visible.map((project, index) => <Reveal key={project._id || project.slug} delay={(index % 3) * 70} className="h-full"><ProjectCard project={project} /></Reveal>)}</div>
        </ApiState>
        {totalPages > 1 && <nav className="mt-10 flex items-center justify-center gap-3" aria-label="Project pagination"><button type="button" disabled={page === 1} onClick={() => setPage((value) => value - 1)} className="rounded-full border border-line px-4 py-2 text-sm disabled:opacity-40">Previous</button><span className="text-sm text-muted">Page {page} of {totalPages}</span><button type="button" disabled={page === totalPages} onClick={() => setPage((value) => value + 1)} className="rounded-full border border-line px-4 py-2 text-sm disabled:opacity-40">Next</button></nav>}
      </section>
    </div>
  );
}
