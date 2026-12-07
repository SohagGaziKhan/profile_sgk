import { resolveAssetUrl } from '../api/client.js';
import { STATUS_LABELS, techName } from '../utils/format.js';

export default function ProjectCard({ project }) {
  const galleryImage = Array.isArray(project.gallery) ? (project.gallery[0]?.url || project.gallery[0]) : '';
  const image = resolveAssetUrl(project.featuredImage || galleryImage);
  const technologies = (project.technologies || []).map(techName).filter(Boolean);
  const github = resolveAssetUrl(project.githubUrl);
  const demo = resolveAssetUrl(project.liveDemoUrl);
  const link = 'text-sm font-semibold text-flame transition hover:text-white';

  return (
    <article className="content-card group flex h-full flex-col">
      <a href={`/projects/${project.slug}`} aria-label={`${project.title} details`} className="block overflow-hidden rounded-xl">
        {image ? (
          <img src={image} alt={`${project.title} preview`} loading="lazy" className="aspect-[16/9] w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div className="grid aspect-[16/9] place-items-center bg-gradient-to-br from-[#351506] via-[#8b2a0a] to-ember font-heading text-2xl font-bold uppercase tracking-widest text-white">{project.category || 'Project'}</div>
        )}
      </a>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <p className="eyebrow">{project.category || 'Project'}</p>
        {project.projectStatus && <span className="rounded-full border border-ember/40 px-2 py-0.5 text-[11px] text-flame">{STATUS_LABELS[project.projectStatus] || project.projectStatus}</span>}
      </div>
      <h3 className="mb-3 mt-2 font-heading text-2xl font-semibold uppercase">{project.title}</h3>
      <p className="text-sm leading-6 text-muted">{project.shortDescription}</p>
      {technologies.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{technologies.slice(0, 5).map((t) => <span key={t} className="rounded-full border border-line px-3 py-1 text-xs text-muted">{t}</span>)}</div>}
      <div className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-6">
        <a href={`/projects/${project.slug}`} className={link}>Details <span aria-hidden="true">→</span></a>
        {demo && <a href={demo} target="_blank" rel="noreferrer noopener" className={link}>Live demo ↗</a>}
        {github && <a href={github} target="_blank" rel="noreferrer noopener" className={link}>GitHub ↗</a>}
      </div>
    </article>
  );
}
