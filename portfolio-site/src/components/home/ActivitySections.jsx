import { resolveAssetUrl } from '../../api/client.js';
import useApiResource from '../../hooks/useApiResource.js';
import Reveal from '../common/Reveal.jsx';
import { STATUS_LABELS, formatDate } from '../../utils/format.js';
import Section, { SectionMoreLink } from './Section.jsx';

export function CurrentWorkSection({ order, itemLimit }) {
  const work = useApiResource('current-work?limit=100');
  if (work.loading || (!work.error && !work.data?.length)) return null;
  const items = work.data || [];
  const visible = itemLimit ? items.slice(0, itemLimit) : items;
  return (
    <Section id="current-work" order={order} eyebrow="In progress" title="Currently" highlight="working on.">
      {work.error ? <p role="status" className="text-center text-sm text-orange-300">Could not load this section: {work.error}</p> : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((item, index) => {
            const thumb = resolveAssetUrl(item.thumbnail);
            const url = resolveAssetUrl(item.projectUrl);
            return (
              <Reveal key={item._id} delay={index * 70}>
                <article className="content-card h-full">
                  {thumb && <img src={thumb} alt="" loading="lazy" className="mb-4 aspect-[16/9] w-full rounded-xl object-cover" />}
                  <p className="eyebrow mb-2">{STATUS_LABELS[item.status] || item.status}{item.startDate ? ` · since ${formatDate(item.startDate, { year: 'numeric', month: 'short' })}` : ''}</p>
                  <h3 className="font-heading text-2xl uppercase">{item.name}</h3>
                  {item.description && <p className="mt-2 text-sm leading-6 text-muted">{item.description}</p>}
                  {typeof item.progress === 'number' && (
                    <div className="mt-4" role="progressbar" aria-valuenow={item.progress} aria-valuemin={0} aria-valuemax={100} aria-label={`${item.name} progress`}>
                      <div className="h-1.5 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-ember" style={{ width: `${item.progress}%` }} /></div>
                      <p className="mt-1 text-xs text-muted">{item.progress}%</p>
                    </div>
                  )}
                  {item.technologies?.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{item.technologies.map((t) => <span key={t} className="rounded-full border border-line px-3 py-1 text-xs text-muted">{t}</span>)}</div>}
                  {url && <a href={url} target="_blank" rel="noreferrer noopener" className="mt-4 inline-flex text-sm font-semibold text-flame hover:text-white">Open ↗</a>}
                </article>
              </Reveal>
            );
          })}
        </div>
      )}
      {!work.error && itemLimit && (work.meta?.total ?? items.length) > itemLimit && <SectionMoreLink href="/projects#current-work" label="View all current work" />}
    </Section>
  );
}

/** Live data from GitHub's public API via the backend proxy. Shows only what GitHub returns; falls back to a profile link. */
export function GithubSection({ order, profile }) {
  const github = useApiResource('github');
  const data = github.data;
  const username = data?.username || profile.data?.githubUsername || 'SohagGaziKhan';
  if (github.loading || !username) return null;

  if (!data?.available) {
    return (
      <Section id="github" order={order} eyebrow="Open source" title="GitHub" highlight="activity.">
        <p className="text-center text-sm text-muted">Live GitHub data is unavailable right now. <a className="text-flame hover:text-white" href={`https://github.com/${encodeURIComponent(username)}`} target="_blank" rel="noreferrer noopener">View @{username} on GitHub ↗</a></p>
      </Section>
    );
  }
  return (
    <Section id="github" order={order} eyebrow="Open source" title="GitHub" highlight="activity.">
      <div className="grid gap-5 lg:grid-cols-[.7fr_1.3fr]">
        <Reveal>
          <article className="content-card h-full">
            <div className="flex items-center gap-4">
              {data.profile.avatar && <img src={data.profile.avatar} alt="" loading="lazy" className="h-16 w-16 rounded-full border border-line" />}
              <div><h3 className="font-heading text-2xl uppercase">{data.profile.name || data.profile.login}</h3><p className="text-sm text-muted">@{data.profile.login}</p></div>
            </div>
            {data.profile.bio && <p className="mt-4 text-sm leading-6 text-muted">{data.profile.bio}</p>}
            <dl className="mt-5 grid grid-cols-2 gap-4 text-center">
              <div className="rounded-xl border border-line p-3"><dt className="text-xs text-muted">Public repos</dt><dd className="font-heading text-3xl text-ember">{data.profile.publicRepos}</dd></div>
              <div className="rounded-xl border border-line p-3"><dt className="text-xs text-muted">Followers</dt><dd className="font-heading text-3xl text-ember">{data.profile.followers}</dd></div>
            </dl>
            <a href={data.profile.url} target="_blank" rel="noreferrer noopener" className="accent-button mt-6 w-full">Open GitHub profile ↗</a>
            {data.recentPushes?.length > 0 && <p className="mt-4 text-xs text-muted">Latest public push: {formatDate(data.recentPushes[0].at)}</p>}
          </article>
        </Reveal>
        <div className="grid gap-4 sm:grid-cols-2">
          {(data.repos || []).slice(0, 6).map((repo, index) => (
            <Reveal key={repo.url} delay={index * 60}>
              <a href={repo.url} target="_blank" rel="noreferrer noopener" className="content-card block h-full">
                <h3 className="font-heading text-xl uppercase">{repo.name}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{repo.description || 'No description provided.'}</p>
                <p className="mt-4 flex flex-wrap gap-x-4 text-xs text-muted">{repo.language && <span className="text-flame">{repo.language}</span>}<span>★ {repo.stars}</span><span>Updated {formatDate(repo.pushedAt)}</span></p>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
      <SectionMoreLink href={`${data.profile.url}?tab=repositories`} label="View all GitHub repositories" />
    </Section>
  );
}
