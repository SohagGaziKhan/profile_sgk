import ApiState from '../components/ApiState.jsx';
import useApiResource from '../hooks/useApiResource.js';
import PageHero from '../components/hero/PageHero.jsx';

const domains = {
  cybersecurity: {
    eyebrow: 'Security-first engineering',
    title: 'Cybersecurity',
    highlight: '& learning.',
    description: 'Authorized security testing, web application security fundamentals and vulnerability research.',
    categoryPrefixes: ['Cybersecurity', 'Security Tools'],
  },
  'web-development': {
    eyebrow: 'Modern application development',
    title: 'Web',
    highlight: 'development.',
    description: 'Responsive interfaces, MERN applications, APIs and maintainable backend architecture.',
    categoryPrefixes: ['Web Development', 'Development Tools'],
  },
  seo: {
    eyebrow: 'Search and performance',
    title: 'Technical',
    highlight: 'SEO.',
    description: 'Search intent, on-page optimization, technical audits and performance-focused improvements.',
    categoryPrefixes: ['SEO'],
  },
};

export default function ProfessionalDomainPage({ domain, site }) {
  const config = domains[domain] || domains.cybersecurity;
  const skills = useApiResource('skills?limit=100');
  const filtered = (skills.data || []).filter((skill) =>
    config.categoryPrefixes.some((prefix) => skill.category?.startsWith(prefix)),
  );

  return (
    <div className="min-h-screen page-gutter pb-20">
      <div className="-mx-6 sm:-mx-10 lg:-mx-16"><PageHero site={site} eyebrow={config.eyebrow} title={config.title} highlight={config.highlight} description={config.description} /></div>
      <div className="pt-12 sm:pt-16">
        <ApiState loading={skills.loading} error={skills.error} empty={filtered.length === 0 && 'No skills are currently visible in this area.'}>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((skill) => (
            <article key={skill._id || skill.name} className="content-card">
              <p className="eyebrow mb-3">{skill.category}</p>
              <h2 className="font-heading text-2xl uppercase">{skill.name}</h2>
              <p className="mt-3 text-sm leading-7 text-muted">{skill.description}</p>
              {skill.proficiency != null && (
                <div className="mt-5">
                  <div className="mb-2 flex justify-between text-xs text-muted"><span>{skill.experienceLevel || 'Learning'}</span><span>{skill.proficiency}%</span></div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-gradient-to-r from-ember to-flame" style={{ width: `${skill.proficiency}%` }} /></div>
                </div>
              )}
            </article>
          ))}
        </div>
        </ApiState>
      </div>
      {domain === 'cybersecurity' && (
        <div className="mt-10 rounded-2xl border border-ember/25 bg-panel p-6 text-sm leading-7 text-muted">
          Security work is focused on authorized, legal and ethical testing. This portfolio does not promote unauthorized access or harmful activity.
        </div>
      )}
    </div>
  );
}
