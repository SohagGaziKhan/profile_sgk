import { resolveAssetUrl } from '../api/client.js';
import { formatDate } from '../utils/format.js';

export default function BlogCard({ article, featured = false }) {
  const image = resolveAssetUrl(article.featuredImage);
  const category = article.category?.name || article.tags?.[0] || 'Article';
  return (
    <article className={`content-card flex h-full flex-col ${featured ? 'lg:grid lg:grid-cols-2 lg:gap-8' : ''}`}>
      <a href={`/blog/${article.slug}`} tabIndex={-1} aria-hidden="true" className="block overflow-hidden rounded-xl">
        {image ? <img src={image} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover" /> : <div className="grid aspect-[16/9] place-items-center bg-gradient-to-br from-[#351506] to-ember font-heading text-2xl font-bold uppercase tracking-widest">{category}</div>}
      </a>
      <div className={`flex flex-1 flex-col ${featured ? 'justify-center' : 'mt-5'}`}>
        <p className="eyebrow mb-3">{category}</p>
        <h3 className={`mb-3 font-heading font-semibold uppercase ${featured ? 'text-3xl sm:text-4xl' : 'text-2xl'}`}><a href={`/blog/${article.slug}`} className="hover:text-flame">{article.title}</a></h3>
        <p className="text-sm leading-6 text-muted">{article.shortDescription}</p>
        <p className="mt-4 text-xs text-muted">{[article.author?.name, formatDate(article.publishedAt), `${article.readingTime || 1} min read`].filter(Boolean).join(' · ')}</p>
        <a href={`/blog/${article.slug}`} className="mt-auto inline-flex pt-5 text-sm font-semibold text-flame hover:text-white">Read more <span aria-hidden="true" className="ml-2">→</span></a>
      </div>
    </article>
  );
}
