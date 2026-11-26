import { useEffect, useMemo, useState } from 'react';
import ApiState from '../components/ApiState.jsx';
import BlogCard from '../components/BlogCard.jsx';
import TableOfContents from '../components/blog/TableOfContents.jsx';
import useApiResource from '../hooks/useApiResource.js';
import useSeo from '../hooks/useSeo.js';
import { getApiData, resolveAssetUrl } from '../api/client.js';
import { blocksToToc, processArticleHtml } from '../utils/article.js';
import { highlightCode } from '../utils/highlight.js';
import { formatDate } from '../utils/format.js';
import PageHero from '../components/hero/PageHero.jsx';

function BlockView({ block }) {
  switch (block.type) {
    case 'heading': { const Tag = `h${block.level}`; return <Tag id={block.id}>{block.text}</Tag>; }
    case 'quote': return <blockquote><p>{block.text}</p>{block.cite && <footer>— {block.cite}</footer>}</blockquote>;
    case 'code': return <pre><code dangerouslySetInnerHTML={{ __html: highlightCode(block.code || '') }} /></pre>;
    case 'image': return <figure><img src={resolveAssetUrl(block.url)} alt={block.alt || ''} loading="lazy" />{block.caption && <figcaption>{block.caption}</figcaption>}</figure>;
    case 'list': { const Tag = block.ordered ? 'ol' : 'ul'; return <Tag>{(block.items || []).map((item, i) => <li key={i}>{item}</li>)}</Tag>; }
    case 'link': return <p><a href={block.url} target="_blank" rel="noopener noreferrer">{block.label}</a></p>;
    case 'divider': return <hr />;
    default: return <p>{block.text || ''}</p>;
  }
}

function ShareBar({ title }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window !== 'undefined' ? window.location.href : '';
  const enc = encodeURIComponent;
  const links = [['X', `https://twitter.com/intent/tweet?text=${enc(title)}&url=${enc(url)}`], ['LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`], ['Facebook', `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`]];
  const copy = async () => { try { await navigator.clipboard.writeText(url); setCopied(true); window.setTimeout(() => setCopied(false), 2000); } catch { /* clipboard unavailable */ } };
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="text-muted">Share:</span>
      {links.map(([label, href]) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="rounded-full border border-line px-3 py-1 hover:border-ember hover:text-flame">{label}</a>)}
      <button type="button" onClick={copy} className="rounded-full border border-line px-3 py-1 hover:border-ember hover:text-flame">{copied ? 'Copied ✓' : 'Copy link'}</button>
    </div>
  );
}

export default function BlogDetailsPage({ slug, profile, site }) {
  const article = useApiResource(`blogs/${encodeURIComponent(slug)}`);
  const data = article.data;
  const [neighbours, setNeighbours] = useState({ prev: null, next: null, related: [] });
  const image = resolveAssetUrl(data?.featuredImage);

  const processed = useMemo(() => {
    if (!data) return { html: '', blocks: null, toc: [] };
    if (data.contentFormat === 'blocks') { const { blocks, toc } = blocksToToc(data.content); return { html: '', blocks, toc }; }
    const { html, toc } = processArticleHtml(typeof data.content === 'string' ? data.content : '');
    return { html, blocks: null, toc };
  }, [data]);

  // Previous / next / related come from the published list (newest first).
  useEffect(() => {
    if (!data) return undefined;
    let active = true;
    getApiData('blogs?limit=50').then(({ data: list }) => {
      if (!active) return;
      const index = list.findIndex((p) => p.slug === data.slug);
      const related = list.filter((p) => p.slug !== data.slug && (p.category?._id === data.category?._id || p.tags?.some((t) => data.tags?.includes(t)))).slice(0, 3);
      setNeighbours({ next: index > 0 ? list[index - 1] : null, prev: index >= 0 && index < list.length - 1 ? list[index + 1] : null, related });
    }).catch(() => {});
    return () => { active = false; };
  }, [data]);

  useSeo({
    title: data ? `${data.seoTitle || data.title}` : 'Article',
    description: data?.seoDescription || data?.shortDescription,
    path: `/blog/${slug}`,
    image: resolveAssetUrl(data?.ogImage || data?.featuredImage),
    type: 'article',
    jsonLd: data ? { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: data.title, description: data.shortDescription, image: image || undefined, datePublished: data.publishedAt, dateModified: data.updatedAt, author: { '@type': 'Person', name: data.author?.name || profile?.data?.fullName } } : null,
  });

  const authorName = data?.author?.name || profile?.data?.fullName;
  const authorPhoto = resolveAssetUrl(profile?.data?.profileImage);
  const gallery = data?.images || [];

  return (
    <div className="min-h-screen pb-20">
      <PageHero site={site} eyebrow={data?.category?.name || 'Article'} title={data?.title || 'Article'} description={data?.subtitle || data?.shortDescription} />
      <div className="page-gutter pt-12 sm:pt-16">
      <ApiState loading={article.loading} error={article.error} empty={!article.loading && !data && 'Article not found.'}>
        {data && (
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,1fr)_240px]">
            <article className="min-w-0 lg:col-start-1 lg:row-start-1">
              <a href="/blog" className="text-sm text-muted transition hover:text-flame">← Back to blog</a>
              <header className="mt-6">
                <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-muted">
                  {authorPhoto && <img src={authorPhoto} alt="" className="h-9 w-9 rounded-full object-cover" />}
                  <span className="text-white">{authorName}</span>
                  <span>· {formatDate(data.publishedAt)}</span>
                  {data.updatedAt && formatDate(data.updatedAt) !== formatDate(data.publishedAt) && <span>· Updated {formatDate(data.updatedAt)}</span>}
                  <span>· {data.readingTime || 1} min read</span>
                </div>
                {data.tags?.length > 0 && <ul className="mt-4 flex flex-wrap gap-2">{data.tags.map((t) => <li key={t} className="rounded-full border border-line px-3 py-1 text-xs text-muted">#{t}</li>)}</ul>}
              </header>
              {image && <img src={image} alt={data.title} className="mt-8 aspect-[16/9] w-full rounded-3xl border border-line object-cover" />}

              <div className="article mt-10">
                {processed.blocks ? processed.blocks.map((block, i) => <BlockView key={i} block={block} />) : <div dangerouslySetInnerHTML={{ __html: processed.html }} />}
              </div>

              {gallery.length > 0 && (
                <section aria-label="Article images" className="mt-10 grid gap-5 sm:grid-cols-2">
                  {gallery.map((img) => (
                    <figure key={img.url} className="article-figure">
                      <img src={resolveAssetUrl(img.url)} alt={img.alt || ''} loading="lazy" className="w-full rounded-2xl border border-line" />
                      {img.caption && <figcaption className="mt-2 text-center text-xs text-muted">{img.caption}</figcaption>}
                    </figure>
                  ))}
                </section>
              )}

              <footer className="mt-12 space-y-8 border-t border-line pt-8">
                <ShareBar title={data.title} />
                {profile?.data && (
                  <aside className="content-card flex items-start gap-4" aria-label="About the author">
                    {authorPhoto && <img src={authorPhoto} alt="" className="h-16 w-16 rounded-full object-cover" />}
                    <div><p className="eyebrow mb-1">Written by</p><p className="font-heading text-xl uppercase">{authorName}</p>{(profile.data.headline || profile.data.introduction) && <p className="mt-2 text-sm leading-6 text-muted">{profile.data.introduction || profile.data.headline}</p>}</div>
                  </aside>
                )}
                {(neighbours.prev || neighbours.next) && (
                  <nav aria-label="More articles" className="grid gap-4 sm:grid-cols-2">
                    {neighbours.prev ? <a href={`/blog/${neighbours.prev.slug}`} className="content-card"><span className="eyebrow">← Previous</span><span className="mt-2 block font-heading text-lg uppercase">{neighbours.prev.title}</span></a> : <span />}
                    {neighbours.next && <a href={`/blog/${neighbours.next.slug}`} className="content-card text-right"><span className="eyebrow">Next →</span><span className="mt-2 block font-heading text-lg uppercase">{neighbours.next.title}</span></a>}
                  </nav>
                )}
                {neighbours.related.length > 0 && (
                  <section aria-label="Related articles"><h2 className="mb-5 font-heading text-2xl uppercase">Related articles</h2><div className="grid gap-5 md:grid-cols-2">{neighbours.related.map((p) => <BlogCard key={p._id} article={p} />)}</div></section>
                )}
                <a href="/blog" className="inline-flex text-sm font-semibold text-flame hover:text-white">← Back to all articles</a>
              </footer>
            </article>
            <aside className="lg:col-start-2 lg:row-start-1 lg:pt-16"><TableOfContents items={processed.toc} /></aside>
          </div>
        )}
      </ApiState>
      </div>
    </div>
  );
}
