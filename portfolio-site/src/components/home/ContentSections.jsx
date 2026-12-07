import useApiResource from '../../hooks/useApiResource.js';
import Reveal from '../common/Reveal.jsx';
import BlogCard from '../BlogCard.jsx';
import Section, { SectionMoreLink } from './Section.jsx';
import { SocialIcon, useSocialLinks } from './SocialLinks.jsx';
import { resolveAssetUrl } from '../../api/client.js';

export function ServicesSection({ order }) {
  const services = useApiResource('services?limit=3&sort=displayOrder');
  if (services.loading || (!services.error && !services.data?.length)) return null;
  const items = services.data || [];
  return (
    <Section id="services" order={order} eyebrow="What I can do" title="Services &" highlight="expertise.">
      {services.error ? <p role="status" className="text-center text-sm text-orange-300">Could not load services: {services.error}</p> : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.slice(0, 3).map((service, index) => (
            <Reveal key={service._id} delay={(index % 3) * 70}>
              <article className="content-card h-full">
                <p className="eyebrow mb-2">{service.category}</p>
                <h3 className="font-heading text-xl uppercase"><a href={`/services/${service.slug}`} className="hover:text-flame">{service.title}</a></h3>
                <p className="mt-2 text-sm leading-6 text-muted">{service.shortDescription}</p>
              </article>
            </Reveal>
          ))}
        </div>
      )}
      {!services.error && (services.meta?.total ?? items.length) > 3 && <SectionMoreLink href="/services" label="View all services" />}
      <p className="mx-auto mt-8 max-w-2xl text-center text-xs leading-6 text-muted">Penetration testing and security assessments are performed only on systems for which the owner has given explicit, written authorization.</p>
    </Section>
  );
}

export function LatestBlogSection({ order }) {
  const posts = useApiResource('blogs?limit=3&sort=-publishedAt');
  if (posts.loading || (!posts.error && !posts.data?.length)) return null;
  const items = posts.data || [];
  return (
    <Section id="blog" order={order} eyebrow="Writing" title="Latest" highlight="articles.">
      {posts.error ? <p role="status" className="text-center text-sm text-orange-300">Could not load articles: {posts.error}</p> : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.slice(0, 3).map((article, index) => <Reveal key={article._id} delay={index * 80} className="h-full"><BlogCard article={article} /></Reveal>)}
        </div>
      )}
      {!posts.error && (posts.meta?.total ?? items.length) > 3 && <SectionMoreLink href="/blog" label="View all articles" />}
    </Section>
  );
}

export function SocialSection({ order, itemLimit }) {
  const social = useSocialLinks();
  if (social.loading || !social.data?.length) return null;
  const items = itemLimit ? social.data.slice(0, itemLimit) : social.data;
  return (
    <Section id="social" order={order} eyebrow="Find me online" title="Social" highlight="profiles.">
      <ul className="mx-auto flex max-w-3xl flex-wrap justify-center gap-4">
        {items.map((item) => {
          const href = resolveAssetUrl(item.url);
          if (!href) return null;
          return (
            <li key={item._id}>
              <a href={href} target="_blank" rel="noreferrer noopener" className="content-card flex items-center gap-3 !p-4">
                <SocialIcon platform={item.platform} />
                <span><span className="block text-sm font-semibold capitalize">{item.label || item.platform}</span>{item.username && <span className="block text-xs text-muted">@{item.username.replace(/^@/, '')}</span>}</span>
              </a>
            </li>
          );
        })}
      </ul>
      {itemLimit && (social.meta?.total ?? social.data.length) > itemLimit && <SectionMoreLink href="/about#social" label="View all social profiles" />}
    </Section>
  );
}
