import FaqList from '../components/FaqList.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import ApiState from '../components/ApiState.jsx';
import useApiResource from '../hooks/useApiResource.js';
import PageHero from '../components/hero/PageHero.jsx';

export default function ServicesPage({ site }) {
  const services = useApiResource('services?limit=100');
  return (
    <div className="min-h-screen pb-20">
      <PageHero site={site} eyebrow="What I can help with" title="What I" highlight="build." description="From the first product idea to a dependable release." />
      <div className="page-gutter pt-16 sm:pt-20">
        <ApiState loading={services.loading} error={services.error} empty={services.data?.length === 0 && 'No services have been published yet.'}>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {(services.data || []).map((service, index) => (
          <a key={service.slug || service._id} href={`/services/${service.slug}`} className="content-card group min-h-52">
            <span className="font-heading text-4xl text-ember/60 transition group-hover:text-ember">{service.number || String(index + 1).padStart(2, '0')}</span>
            <h2 className="mt-5 font-heading text-2xl uppercase">{service.title}</h2>
            <p className="mt-3 text-sm leading-6 text-muted">{service.shortDescription}</p>
            <span className="mt-5 inline-flex text-sm font-semibold text-flame">View service <span className="ml-2">→</span></span>
          </a>
        ))}
        </div>
        </ApiState>
      <section className="py-20">
        <SectionHeading eyebrow="A few quick answers" title="Good to" highlight="know." />
        <FaqList />
      </section>
      <div className="text-center"><a href="/contact" className="accent-button">Discuss a project <span aria-hidden="true" className="ml-2">↗</span></a></div>
      </div>
    </div>
  );
}
