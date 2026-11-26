import ApiState from '../components/ApiState.jsx';
import useApiResource from '../hooks/useApiResource.js';
import { resolveAssetUrl } from '../api/client.js';
import useSeo from '../hooks/useSeo.js';
import { STATUS_LABELS } from '../utils/format.js';
import PageHero from '../components/hero/PageHero.jsx';

export default function ProjectDetailsPage({ slug, site }) {
  const project = useApiResource(`projects/${encodeURIComponent(slug)}`);
  const data = project.data;
  const image = resolveAssetUrl(data?.featuredImage);
  const technologies = (data?.technologies || [])
    .map((item) => (typeof item === 'string' ? item : item?.name))
    .filter(Boolean);
  useSeo({
    title: data ? `${data.seo?.title || data.title} | Project` : 'Project',
    description: data?.seo?.description || data?.shortDescription,
    path: `/projects/${slug}`,
    image: resolveAssetUrl(data?.seo?.ogImage || data?.featuredImage),
    jsonLd: data ? { '@context': 'https://schema.org', '@type': 'CreativeWork', name: data.title, description: data.shortDescription, url: window.location.href, image: image || undefined, codeRepositoryUrl: data.githubUrl || undefined } : null,
  });

  return (
    <div className="min-h-screen pb-24">
      <PageHero
        site={site}
        eyebrow={data ? `${data.category || 'Featured project'}${data.projectStatus ? ` · ${STATUS_LABELS[data.projectStatus] || data.projectStatus}` : ''}` : 'Project'}
        title={data?.title || 'Project details'}
        description={data?.shortDescription}
        actions={data && <>
          <a href="/projects" className="rounded-full border border-line px-5 py-3 text-sm font-semibold text-white transition hover:border-ember">← Back to projects</a>
          {data.liveDemoUrl && <a href={data.liveDemoUrl} target="_blank" rel="noreferrer noopener" className="accent-button">Live demo <span className="ml-2">↗</span></a>}
          {data.githubUrl && <a href={data.githubUrl} target="_blank" rel="noreferrer noopener" className="rounded-full border border-line px-5 py-3 text-sm font-semibold text-white transition hover:border-ember hover:text-flame">GitHub <span className="ml-2">↗</span></a>}
        </>}
        visual={image
          ? <img src={image} alt={data?.title || ''} className="relative aspect-[4/3] w-full rounded-[2rem] border border-line object-cover shadow-[0_30px_100px_rgba(255,90,31,.16)]" />
          : <div className="relative grid aspect-[4/3] w-full place-items-center overflow-hidden rounded-[2rem] border border-ember/30 bg-[linear-gradient(135deg,#351506,#111114_70%,#ff5a1f)]"><span className="font-heading text-3xl uppercase tracking-[.2em]">{data?.category || 'Project'}</span></div>}
      />
      <ApiState loading={project.loading} error={project.error} empty={!project.loading && !data && 'Project not found.'}>
        {data && (
          <>
            <section className="page-gutter grid gap-6 py-16 lg:grid-cols-[1fr_320px]">
              <div className="space-y-6">
                {data.fullDescription && (
                  <article className="content-card">
                    <p className="eyebrow mb-4">Overview</p>
                    <div className="prose prose-invert max-w-none text-sm leading-7 text-muted sm:text-base" dangerouslySetInnerHTML={{ __html: data.fullDescription }} />
                  </article>
                )}
                {[
                  ['Problem statement', data.problemStatement],
                  ['Solution', data.solutions],
                  ['Architecture', data.architecture],
                  ['Development process', data.developmentProcess],
                  ['Challenges', data.challenges],
                  ['Security implementation', data.securityImplementation],
                  ['Lessons learned', data.lessonsLearned],
                ].map(([title, text]) => text && (
                  <article key={title} className="content-card">
                    <p className="eyebrow mb-3">{title}</p>
                    <p className="whitespace-pre-line text-sm leading-7 text-muted sm:text-base">{text}</p>
                  </article>
                ))}
              </div>
              <aside className="space-y-5">
                {technologies.length > 0 && (
                  <div className="content-card">
                    <p className="eyebrow mb-4">Technology stack</p>
                    <div className="flex flex-wrap gap-2">
                      {technologies.map((technology) => <span key={technology} className="rounded-full border border-ember/30 bg-ember/5 px-3 py-2 text-xs text-flame">{technology}</span>)}
                    </div>
                  </div>
                )}
                {data.features?.length > 0 && (
                  <div className="content-card">
                    <p className="eyebrow mb-4">Key features</p>
                    <ul className="space-y-3 text-sm text-muted">
                      {data.features.map((feature) => <li key={feature} className="flex gap-3"><span className="text-ember">/</span>{feature}</li>)}
                    </ul>
                  </div>
                )}
              </aside>
            </section>

            {data.gallery?.length > 0 && (
              <section className="page-gutter pb-10">
                <p className="eyebrow mb-5">Project gallery</p>
                <div className="grid gap-5 md:grid-cols-2">
                  {data.gallery.map((item, index) => (
                    <img key={`${item.url}-${index}`} src={resolveAssetUrl(item.url)} alt={item.alt || `${data.title} preview ${index + 1}`} className="aspect-[16/10] w-full rounded-2xl border border-line object-cover" />
                  ))}
                </div>
              </section>
            )}
            {data.relatedProjects?.length > 0 && (
              <section className="page-gutter pb-10" aria-label="Related projects">
                <p className="eyebrow mb-5">Related projects</p>
                <div className="grid gap-5 md:grid-cols-3">
                  {data.relatedProjects.map((item) => (
                    <a key={item._id} href={`/projects/${item.slug}`} className="content-card block">
                      <p className="eyebrow mb-2">{item.category}</p>
                      <h3 className="font-heading text-xl uppercase">{item.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-muted">{item.shortDescription}</p>
                    </a>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </ApiState>
    </div>
  );
}
