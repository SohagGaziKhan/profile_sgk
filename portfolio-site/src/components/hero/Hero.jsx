import { lazy, Suspense, useEffect, useState } from 'react';
import { resolveAssetUrl } from '../../api/client.js';
import { SocialIconRow, useSocialLinks } from '../home/SocialLinks.jsx';
import { AVAILABILITY_LABELS } from '../../utils/format.js';

const HeroScene = lazy(() => import('./HeroScene.jsx'));
const DEFAULT_IDENTITIES = ['Full-Stack Web Developer', 'Cybersecurity Engineer', 'SEO Specialist'];

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

export default function Hero({ profile, site, order, section }) {
  const data = profile.data;
  const name = data?.fullName || site?.siteName || 'Sohag Gazi Khan';
  const identities = data?.identities?.length ? data.identities : DEFAULT_IDENTITIES;
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const social = useSocialLinks();
  const resume = resolveAssetUrl(data?.resumeUrl);
  const description = data?.introduction || 'I build modern digital experiences, develop scalable web applications, and explore cybersecurity to create secure, reliable, and practical digital solutions.';

  useEffect(() => {
    if (reduced || identities.length < 2) return undefined;
    const id = window.setInterval(() => setActive((i) => (i + 1) % identities.length), 2800);
    return () => window.clearInterval(id);
  }, [reduced, identities.length]);

  return (
    <section id="home" data-hero style={{ order }} className="relative flex min-h-[calc(100svh-72px)] items-center overflow-hidden border-b border-ember/20 bg-[radial-gradient(ellipse_at_50%_85%,rgba(255,90,31,.2),transparent_58%)] py-16 sm:py-20">
      <div className="pointer-events-none absolute inset-4 rounded-2xl border border-ember/20 shadow-[inset_0_0_70px_rgba(255,90,31,.08)] sm:inset-8" />
      <div className="page-gutter relative z-10 grid items-center gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
        <div className="order-2 animate-rise lg:order-1">
          {data?.professionalStatus && <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-ember/30 px-3 py-1 text-xs text-flame"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-ember" />{AVAILABILITY_LABELS[data.professionalStatus] || data.professionalStatus}</p>}
          <p className="eyebrow mb-3">{section?.title && section.title !== 'Hello' ? section.title : 'Hello, I am'}</p>
          <h1 className="font-heading text-5xl font-bold uppercase leading-[.92] sm:text-7xl xl:text-8xl">{name}</h1>
          <p className="mt-4 font-heading text-lg font-semibold uppercase tracking-[.12em] text-white sm:text-xl">Securing the Web. Building the Future.</p>
          <p className="mt-5 min-h-[2.2em] font-heading text-2xl uppercase tracking-wide text-ember sm:text-3xl" aria-hidden={!reduced}>
            {reduced ? identities.join(' · ') : <span key={active} className="inline-block animate-rise">{identities[active]}</span>}
          </p>
          <ul className="sr-only">{identities.map((item) => <li key={item}>{item}</li>)}</ul>
          <ul className="mt-3 flex flex-wrap gap-2" aria-hidden="true">
            {identities.map((item, index) => (
              <li key={item} className={`rounded-full border px-3 py-1 text-xs transition ${index === active && !reduced ? 'border-ember bg-ember/10 text-flame' : 'border-line text-muted'}`}>{item}</li>
            ))}
          </ul>
          {description && <p className="mt-6 max-w-xl text-base leading-7 text-muted sm:text-lg">{description}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            <a className="accent-button" href="/projects">Explore my work <span aria-hidden="true" className="ml-2">↗</span></a>
            {resume && <a className="rounded-full border border-line px-6 py-3 text-sm font-semibold text-white transition hover:border-ember" href={resume} target="_blank" rel="noreferrer noopener" download>Download resume</a>}
          </div>
          {social.data?.length > 0 && <SocialIconRow links={social.data} className="mt-8" />}
        </div>

        <div className="relative order-1 mx-auto aspect-[5/4] w-full max-w-[640px] lg:order-2 lg:aspect-[6/5]">
          <div className="absolute bottom-[8%] left-[10%] h-16 w-[80%] rounded-[50%] bg-ember/30 blur-3xl" />
          <Suspense fallback={null}><HeroScene config={site?.hero3d} /></Suspense>
        </div>
      </div>
    </section>
  );
}
