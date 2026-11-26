import { resolveAssetUrl } from '../../api/client.js';

/** Admin-managed free-form blocks (image / cta / quote / text) from Layout > homepageBlocks. Preserved from the original site. */
export default function HomepageBlocks({ blocks }) {
  const visible = [...(blocks || [])].filter((block) => block.visible).sort((a, b) => a.order - b.order);
  return visible.map((block) => {
    const image = resolveAssetUrl(block.image);
    const common = { key: block.id, style: { order: block.order }, className: 'page-gutter py-12' };
    if (block.type === 'image' && image) return <section {...common}><img src={image} alt={block.title || ''} loading="lazy" className="mx-auto max-h-[560px] w-full rounded-2xl object-cover" />{block.body && <p className="mt-4 text-center text-sm text-muted">{block.body}</p>}</section>;
    if (block.type === 'cta') return <section {...common} className="page-gutter py-12 text-center"><h2 className="font-heading text-4xl uppercase">{block.title}</h2>{block.body && <p className="mt-3 text-muted">{block.body}</p>}{block.ctaLabel && <a className="accent-button mt-5" href={block.ctaHref || '/contact'}>{block.ctaLabel}</a>}</section>;
    if (block.type === 'quote') return <section {...common}><blockquote className="mx-auto max-w-3xl border-l-2 border-ember pl-6 text-2xl text-white">{block.body}</blockquote>{block.title && <p className="mx-auto mt-3 max-w-3xl text-sm text-muted">{block.title}</p>}</section>;
    return <section {...common} className="page-gutter py-12 text-center"><h2 className="font-heading text-4xl uppercase">{block.title}</h2><p className="mx-auto mt-3 max-w-2xl text-muted">{block.body}</p></section>;
  });
}
