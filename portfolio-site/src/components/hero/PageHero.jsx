import { lazy, Suspense } from 'react';

const HeroScene = lazy(() => import('./HeroScene.jsx'));

export default function PageHero({ eyebrow, title, highlight, description, site, actions, visual, className = '' }) {
  return (
    <section data-hero className={`relative isolate overflow-hidden border-b border-ember/20 bg-[radial-gradient(ellipse_at_75%_50%,rgba(255,90,31,.14),transparent_52%)] ${className}`}>
      <div className="pointer-events-none absolute inset-4 rounded-2xl border border-ember/15 shadow-[inset_0_0_70px_rgba(255,90,31,.06)] sm:inset-8" />
      <div className="page-gutter relative z-10 grid min-h-[420px] items-center gap-8 py-16 sm:py-20 lg:grid-cols-[1fr_.9fr]">
        <div className="relative z-10">
          {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
          <h1 className="max-w-4xl font-heading text-5xl font-bold uppercase leading-[.94] sm:text-7xl">
            {title} {highlight && <span className="text-ember">{highlight}</span>}
          </h1>
          {description && <p className="mt-6 max-w-2xl text-base leading-7 text-muted sm:text-lg">{description}</p>}
          {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
        </div>
        <div className="relative mx-auto aspect-[5/4] w-full max-w-[560px] lg:aspect-[6/5]">
          <div className="absolute inset-[8%] rounded-full border border-ember/20 shadow-[inset_0_0_70px_rgba(255,90,31,.08)]" />
          <div className="absolute bottom-[8%] left-[10%] h-16 w-[80%] rounded-[50%] bg-ember/25 blur-3xl" />
          <Suspense fallback={null}><HeroScene config={site?.hero3d} /></Suspense>
          {visual && <div className="absolute inset-0 z-10 grid place-items-center">{visual}</div>}
        </div>
      </div>
    </section>
  );
}
