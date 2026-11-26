import { useEffect } from 'react';

function setTag(selector, create, content) {
  let el = document.head.querySelector(selector);
  if (!content) { el?.remove(); return; }
  if (!el) { el = create(); document.head.appendChild(el); }
  el.setAttribute('content', content);
}
const meta = (attr, key) => () => { const el = document.createElement('meta'); el.setAttribute(attr, key); return el; };

/** Client-side metadata for each route. (Search engines that do not run JS need pre-rendering; see README.) */
export default function useSeo({ title, description, path, image, type = 'website', noindex = false, jsonLd }) {
  const ld = jsonLd ? JSON.stringify(jsonLd) : '';
  useEffect(() => {
    if (title) document.title = title;
    const url = `${window.location.origin}${path ?? window.location.pathname}`;
    setTag('meta[name="description"]', meta('name', 'description'), description);
    setTag('meta[name="robots"]', meta('name', 'robots'), noindex ? 'noindex,nofollow' : '');
    setTag('meta[property="og:title"]', meta('property', 'og:title'), title);
    setTag('meta[property="og:description"]', meta('property', 'og:description'), description);
    setTag('meta[property="og:type"]', meta('property', 'og:type'), type);
    setTag('meta[property="og:url"]', meta('property', 'og:url'), url);
    setTag('meta[property="og:image"]', meta('property', 'og:image'), image);
    setTag('meta[name="twitter:card"]', meta('name', 'twitter:card'), image ? 'summary_large_image' : 'summary');
    setTag('meta[name="twitter:title"]', meta('name', 'twitter:title'), title);
    setTag('meta[name="twitter:description"]', meta('name', 'twitter:description'), description);
    setTag('meta[name="twitter:image"]', meta('name', 'twitter:image'), image);
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
    canonical.href = url;

    let script = document.head.querySelector('script[data-seo-jsonld]');
    if (!ld) script?.remove();
    else {
      if (!script) { script = document.createElement('script'); script.type = 'application/ld+json'; script.dataset.seoJsonld = '1'; document.head.appendChild(script); }
      script.textContent = ld;
    }
  }, [title, description, path, image, type, noindex, ld]);
}
