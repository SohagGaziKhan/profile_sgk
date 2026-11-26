import { useEffect, useState } from 'react';
import ApiState from '../components/ApiState.jsx';
import BlogCard from '../components/BlogCard.jsx';
import useApiResource from '../hooks/useApiResource.js';
import useSeo from '../hooks/useSeo.js';
import { getApiData } from '../api/client.js';
import { inputClass } from '../components/admin/AdminField.jsx';
import PageHero from '../components/hero/PageHero.jsx';

const PAGE_SIZE = 9;

export default function BlogPage({ site }) {
  useSeo({ title: 'Blog | Sohag Gazi Khan', description: 'Articles on full-stack engineering, cybersecurity and SEO.', path: '/blog' });
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [state, setState] = useState({ loading: true, error: '' });
  const categories = useApiResource('blogs/categories');
  const featured = useApiResource('blogs?featured=true&limit=1');

  useEffect(() => { const id = window.setTimeout(() => { setDebounced(query.trim()); setPage(1); }, 350); return () => window.clearTimeout(id); }, [query]);
  useEffect(() => { setPage(1); }, [category]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
    if (debounced) params.set('q', debounced);
    if (category) params.set('category', category);
    setState({ loading: true, error: '' });
    getApiData(`blogs?${params}`).then(({ data, meta: m }) => {
      if (!active) return;
      setItems((current) => (page === 1 ? data : [...current, ...data]));
      setMeta(m);
      setState({ loading: false, error: '' });
    }).catch((error) => active && setState({ loading: false, error: error.message }));
    return () => { active = false; };
  }, [page, debounced, category]);

  const hero = !debounced && !category ? featured.data?.[0] : null;
  const list = hero ? items.filter((p) => p.slug !== hero.slug) : items;
  const hasMore = meta && page < (meta.totalPages ?? Math.ceil(meta.total / PAGE_SIZE));

  return (
    <div className="min-h-screen pb-20">
      <PageHero site={site} eyebrow="Notes from the workbench" title="The" highlight="blog." description="Engineering, security and search — written up as I learn and build." />
      <div className="page-gutter pt-16 sm:pt-20">
      {hero && <div className="mb-8"><BlogCard article={hero} featured /></div>}
      <div className="mb-8 grid gap-4 sm:grid-cols-[1fr_auto]">
        <div><label htmlFor="blog-search" className="sr-only">Search articles</label><input id="blog-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search articles…" className={`${inputClass} mt-0`} /></div>
        {categories.data?.length > 0 && (
          <div><label htmlFor="blog-category" className="sr-only">Filter by category</label>
            <select id="blog-category" value={category} onChange={(e) => setCategory(e.target.value)} className={`${inputClass} mt-0`}>
              <option value="">All categories</option>
              {categories.data.map((c) => <option key={c._id} value={c.slug}>{c.name}</option>)}
            </select></div>
        )}
      </div>
      <ApiState loading={state.loading && items.length === 0} error={state.error} empty={!state.loading && list.length === 0 && !hero && (debounced || category ? 'No articles match your search.' : 'No published articles yet.')}>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{list.map((article) => <BlogCard key={article._id || article.slug} article={article} />)}</div>
        {hasMore && <div className="mt-10 text-center"><button type="button" onClick={() => setPage((p) => p + 1)} disabled={state.loading} className="accent-button">{state.loading ? 'Loading…' : 'Load more'}</button></div>}
      </ApiState>
      </div>
    </div>
  );
}
