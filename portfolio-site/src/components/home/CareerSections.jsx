import { resolveAssetUrl } from '../../api/client.js';
import useApiResource from '../../hooks/useApiResource.js';
import Reveal from '../common/Reveal.jsx';
import { formatDate, formatMonthYear } from '../../utils/format.js';
import Section, { SectionMoreLink } from './Section.jsx';

const EMPLOYMENT = { full_time: 'Full-time', part_time: 'Part-time', contract: 'Contract', freelance: 'Freelance', internship: 'Internship', self_employed: 'Self-employed', volunteer: 'Volunteer' };
const pill = 'rounded-full border border-line px-3 py-1 text-xs text-muted';

function useList(path) {
  const { data, meta, loading, error } = useApiResource(path);
  return { items: data || [], meta, loading, error };
}
const ErrorNote = ({ error }) => <p role="status" className="text-center text-sm text-orange-300">Could not load this section: {error}</p>;

export function ExperienceSection({ order, showHeading = true, emptyMessage, itemLimit }) {
  const { items, meta, loading, error } = useList('experience?limit=100');
  if (loading) return null;
  if (!error && items.length === 0) {
    return emptyMessage ? <Section id="experience" order={order} eyebrow="The journey" title="Professional" highlight="experience." heading={showHeading}><p className="text-center text-sm text-muted">{emptyMessage}</p></Section> : null;
  }
  const sorted = [...items].sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
  const visible = itemLimit ? sorted.slice(0, itemLimit) : sorted;
  return (
    <Section id="experience" order={order} eyebrow="The journey" title="Professional" highlight="experience." heading={showHeading}>
      {error ? <ErrorNote error={error} /> : (
        <ol className="mx-auto max-w-4xl space-y-8 border-l border-ember/60 pl-6">
          {visible.map((job, index) => {
            const logo = resolveAssetUrl(job.companyLogo);
            return (
              <Reveal as="li" key={job._id} delay={index * 60} className="relative">
                <span className="absolute -left-[31px] top-2 h-3 w-3 rounded-full bg-ember shadow-glow" />
                <p className="eyebrow">{formatMonthYear(job.startDate)} — {job.isCurrent ? 'Present' : formatMonthYear(job.endDate) || '—'}</p>
                <div className="mt-2 flex items-center gap-3">
                  {logo && <img src={logo} alt="" loading="lazy" className="h-10 w-10 rounded-lg object-cover" />}
                  <h3 className="font-heading text-2xl uppercase">{job.jobTitle} <span className="text-ember">·</span> {job.company}</h3>
                </div>
                <p className="mt-1 text-xs text-muted">{[EMPLOYMENT[job.employmentType], job.location].filter(Boolean).join(' · ')}</p>
                {job.description && <p className="mt-3 text-sm leading-6 text-muted">{job.description}</p>}
                {job.responsibilities?.length > 0 && <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted marker:text-ember">{job.responsibilities.map((r) => <li key={r}>{r}</li>)}</ul>}
                {job.technologies?.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{job.technologies.map((t) => <span key={t} className={pill}>{t}</span>)}</div>}
              </Reveal>
            );
          })}
        </ol>
      )}
      {!error && itemLimit && (meta?.total ?? items.length) > itemLimit && <SectionMoreLink href="/experience" label="View all experience" />}
    </Section>
  );
}

export function EducationSection({ order, itemLimit }) {
  const { items, meta, loading, error } = useList('education?limit=100');
  if (loading || (!error && items.length === 0)) return null;
  const sorted = [...items].sort((a, b) => (b.startYear || 0) - (a.startYear || 0));
  const visible = itemLimit ? sorted.slice(0, itemLimit) : sorted;
  return (
    <Section id="education" order={order} eyebrow="Academic background" title="Education" highlight="timeline.">
      {error ? <ErrorNote error={error} /> : (
        <ol className="mx-auto max-w-4xl space-y-8 border-l border-ember/60 pl-6">
          {visible.map((item, index) => {
            const logo = resolveAssetUrl(item.institutionLogo);
            return (
              <Reveal as="li" key={item._id} delay={index * 60} className="relative">
                <span className="absolute -left-[31px] top-2 h-3 w-3 rounded-full bg-ember shadow-glow" />
                <p className="eyebrow">{item.startYear} — {item.academicStatus === 'ongoing' || item.academicStatus === 'in_progress' ? 'Present' : item.endYear || '—'}</p>
                <div className="mt-2 flex items-center gap-3">
                  {logo && <img src={logo} alt="" loading="lazy" className="h-10 w-10 rounded-lg object-cover" />}
                  <h3 className="font-heading text-2xl uppercase">{item.degree} <span className="text-ember">·</span> {item.institution}</h3>
                </div>
                <p className="mt-1 text-xs text-muted">{[item.subject, item.location].filter(Boolean).join(' · ')}</p>
                {item.description && <p className="mt-3 text-sm leading-6 text-muted">{item.description}</p>}
              </Reveal>
            );
          })}
        </ol>
      )}
      {!error && itemLimit && (meta?.total ?? items.length) > itemLimit && <SectionMoreLink href="/about#education" label="View all education" />}
    </Section>
  );
}

export function CertificationsSection({ order, itemLimit }) {
  const { items, meta, loading, error } = useList('certifications?limit=100');
  if (loading || (!error && items.length === 0)) return null;
  const visible = itemLimit ? items.slice(0, itemLimit) : items;
  return (
    <Section id="certifications" order={order} eyebrow="Verified credentials" title="Certifications" highlight="& achievements.">
      {error ? <ErrorNote error={error} /> : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((cert, index) => {
            const image = resolveAssetUrl(cert.certificateImage);
            const url = resolveAssetUrl(cert.verificationUrl);
            return (
              <Reveal key={cert._id} delay={index * 60}>
                <article className="content-card h-full">
                  {image && <img src={image} alt={`${cert.name} certificate`} loading="lazy" className="mb-4 aspect-[4/3] w-full rounded-xl border border-line object-cover" />}
                  <p className="eyebrow mb-2">{cert.issuer} · {formatDate(cert.issueDate, { year: 'numeric', month: 'short' })}</p>
                  <h3 className="font-heading text-xl uppercase">{cert.name}</h3>
                  {cert.description && <p className="mt-2 text-sm leading-6 text-muted">{cert.description}</p>}
                  {cert.credentialId && <p className="mt-3 text-xs text-muted">Credential ID: {cert.credentialId}</p>}
                  {url && <a href={url} target="_blank" rel="noreferrer noopener" className="mt-4 inline-flex text-sm font-semibold text-flame hover:text-white">Verify credential ↗</a>}
                </article>
              </Reveal>
            );
          })}
        </div>
      )}
      {!error && itemLimit && (meta?.total ?? items.length) > itemLimit && <SectionMoreLink href="/about#certifications" label="View all certifications" />}
    </Section>
  );
}

const skillCard = (category) => {
  if (/cyber|security|penetrat/i.test(category)) return 'Cybersecurity';
  if (/devops|infrastructure|seo|linux|network/i.test(category)) return 'DevOps & SEO';
  return 'Development';
};
export function SkillsSection({ order, showHeading = true, emptyMessage, itemLimit }) {
  const { items, meta, loading, error } = useList('skills?limit=100');
  if (loading) return null;
  if (!error && items.length === 0) {
    return emptyMessage ? <Section id="skills" order={order} eyebrow="Technical expertise" title="Skills" highlight="& tools." heading={showHeading}><p className="text-center text-sm text-muted">{emptyMessage}</p></Section> : null;
  }
  const visible = itemLimit ? items.slice(0, itemLimit) : items;
  const groups = visible.reduce((acc, skill) => { (acc[skillCard(skill.category || 'Other')] ||= []).push(skill); return acc; }, {});
  const names = ['Cybersecurity', 'Development', 'DevOps & SEO'].filter((name) => groups[name]?.length);
  return (
    <Section id="skills" order={order} eyebrow="Technical expertise" title="Skills" highlight="& tools." heading={showHeading}>
      {error ? <ErrorNote error={error} /> : (
        <div className="grid gap-5 md:grid-cols-2">
          {names.map((category, index) => (
            <Reveal key={category} delay={index * 80}>
              <article className="content-card h-full">
                <h3 className="font-heading text-2xl uppercase">{category}</h3>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {groups[category].map((skill) => <li key={skill._id || skill.name} title={skill.description || undefined} className="rounded-full border border-ember/30 bg-ember/5 px-3 py-1.5 text-sm text-white/90">{skill.name}</li>)}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      )}
      {!error && itemLimit && (meta?.total ?? items.length) > itemLimit && <SectionMoreLink href="/skills" label="View all skills" />}
    </Section>
  );
}
