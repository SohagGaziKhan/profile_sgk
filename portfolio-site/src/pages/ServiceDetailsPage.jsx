import ApiState from '../components/ApiState.jsx';
import useApiResource from '../hooks/useApiResource.js';
import PageHero from '../components/hero/PageHero.jsx';

export default function ServiceDetailsPage({ slug, site }) {
  const resource = useApiResource(`services/${encodeURIComponent(slug)}`);
  const service = resource.data;
  const deliverables = service?.deliverables?.length
    ? service.deliverables.map((item, index) => typeof item === 'string'
      ? { label: `Included ${index + 1}`, title: item, text: service.fullDescription || 'Details are managed from the service content editor.' }
      : item)
    : service?.deliverables || [];

  return (
    <div className="min-h-screen page-gutter pb-20">
      <div className="-mx-6 sm:-mx-10 lg:-mx-16"><PageHero site={site} eyebrow="Service" title={service?.title || 'Service details'} description={service?.shortDescription} actions={<a href="/services" className="rounded-full border border-line px-5 py-3 text-sm font-semibold text-white transition hover:border-ember">← Back to services</a>} /></div>
      <ApiState loading={resource.loading} error={resource.error} empty={!service && 'Service not found.'}>
      {service && <>
      <section className="grid gap-6 py-10 md:grid-cols-3">
        {deliverables.map((item) => (
          <article key={item.title} className="content-card">
            <p className="eyebrow mb-4">{item.label}</p>
            <h2 className="font-heading text-2xl uppercase">{item.title}</h2>
            <p className="mt-3 text-sm leading-7 text-muted">{item.text}</p>
          </article>
        ))}
      </section>
      <div className="text-center"><a href="/contact" className="accent-button">Discuss this service <span className="ml-2">↗</span></a></div>
      </>}
      </ApiState>
    </div>
  );
}
