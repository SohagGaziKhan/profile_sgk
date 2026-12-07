import { resolveAssetUrl } from '../../api/client.js';
import Reveal from '../common/Reveal.jsx';
import { whatsappLink } from '../../utils/format.js';
import Section from './Section.jsx';

const hasText = (value) => typeof value === 'string' && value.trim().length > 0;

/** Professional introduction. Every block comes from the Profile in the admin; nothing is rendered if it is empty. */
export function IntroSection({ profile, order }) {
  const data = profile.data;
  const blocks = [
    ['Current focus', data?.currentFocus],
    ['Technical interests', data?.careerInterests],
    ['Professional goals', data?.professionalGoals],
  ].filter(([, text]) => hasText(text));
  if (!hasText(data?.introduction) && blocks.length === 0) return null;
  return (
    <Section id="intro" order={order} eyebrow="Introduction" title="Engineering across" highlight="three disciplines." description={data?.introduction}>
      {blocks.length > 0 && (
        <div className="grid gap-5 md:grid-cols-3">
          {blocks.map(([label, text], index) => (
            <Reveal key={label} delay={index * 90}>
              <article className="content-card h-full"><p className="eyebrow mb-3">{label}</p><p className="whitespace-pre-line text-sm leading-7 text-muted">{text}</p></article>
            </Reveal>
          ))}
        </div>
      )}
    </Section>
  );
}

export function AboutSection({ profile, order, section }) {
  const data = profile.data;
  if (!data) return null;
  const photo = resolveAssetUrl(data.profileImage);
  const resume = resolveAssetUrl(data.resumeUrl);
  const whatsapp = whatsappLink(data.whatsapp);
  const detail = [
    ['Technical background', data.technicalBackground],
    ['Development philosophy', data.developmentPhilosophy],
    ['Career interests', data.careerInterests],
  ].filter(([, text]) => hasText(text));
  if (!photo && !hasText(data.biography) && !hasText(data.introduction) && detail.length === 0) return null;

  return (
    <Section id="about" order={order} eyebrow="About" title={section?.title && section.title !== 'About Me' ? section.title : 'About'} highlight={section?.title && section.title !== 'About Me' ? '' : 'me.'} description={data.headline}>
      <div className="grid items-start gap-8 lg:grid-cols-[.8fr_1.2fr]">
        <Reveal>
          <div className="rounded-2xl border border-ember/30 bg-[radial-gradient(ellipse_at_bottom,rgba(255,90,31,.2),transparent_65%)] p-4">
            {photo ? <img src={photo} alt={`${data.fullName} portrait`} loading="lazy" className="max-h-[480px] w-full rounded-xl object-cover object-top" /> : <div className="grid min-h-60 place-items-center font-heading text-xl uppercase text-muted">{data.fullName}</div>}
          </div>
          <dl className="mt-5 space-y-2 text-sm">
            {data.location && <div className="flex gap-3"><dt className="w-24 text-muted">Location</dt><dd>{data.location}</dd></div>}
            {data.email && <div className="flex gap-3"><dt className="w-24 text-muted">Email</dt><dd><a className="text-flame hover:text-white" href={`mailto:${data.email}`}>{data.email}</a></dd></div>}
            {whatsapp && <div className="flex gap-3"><dt className="w-24 text-muted">WhatsApp</dt><dd><a className="text-flame hover:text-white" href={whatsapp} target="_blank" rel="noreferrer noopener">{data.whatsapp}</a></dd></div>}
          </dl>
          {resume && <a href={resume} target="_blank" rel="noreferrer noopener" download className="accent-button mt-6">Download resume</a>}
        </Reveal>
        <Reveal delay={100} className="space-y-5">
          {data.identities?.length > 0 && <div><p className="eyebrow mb-3">Professional focus</p><div className="flex flex-wrap gap-2">{data.identities.map((identity) => <span key={identity} className="rounded-full border border-ember/30 bg-ember/5 px-3 py-1.5 text-sm">{identity}</span>)}</div></div>}
          {hasText(data.introduction) && <article className="content-card"><p className="eyebrow mb-4">Introduction</p><p className="whitespace-pre-line text-sm leading-7 text-muted sm:text-base">{data.introduction}</p></article>}
          {hasText(data.biography) && <article className="content-card"><p className="eyebrow mb-4">Biography</p><p className="whitespace-pre-line text-sm leading-7 text-muted sm:text-base">{data.biography}</p></article>}
          {detail.map(([label, text]) => <article key={label} className="content-card"><p className="eyebrow mb-3">{label}</p><p className="whitespace-pre-line text-sm leading-7 text-muted">{text}</p></article>)}
          <a href="/contact" className="accent-button">Contact me <span aria-hidden="true" className="ml-2">↗</span></a>
        </Reveal>
      </div>
    </Section>
  );
}
