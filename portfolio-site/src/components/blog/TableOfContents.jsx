import { useEffect, useState } from 'react';

/** Nested TOC with scroll-spy. Sticky sidebar on large screens, collapsible block on mobile. */
export default function TableOfContents({ items }) {
  const [active, setActive] = useState('');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!items.length) return undefined;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (visible) setActive(visible.target.id);
    }, { rootMargin: '-90px 0px -65% 0px' });
    items.forEach(({ id }) => { const el = document.getElementById(id); if (el) observer.observe(el); });
    return () => observer.disconnect();
  }, [items]);

  if (items.length < 2) return null;
  const list = (
    <ol className="space-y-1.5 text-sm">
      {items.map((item) => (
        <li key={item.id} style={{ paddingLeft: `${(item.level - 2) * 14}px` }}>
          <a href={`#${item.id}`} aria-current={active === item.id ? 'true' : undefined} onClick={() => setOpen(false)} className={`block border-l-2 py-1 pl-3 transition hover:text-flame ${active === item.id ? 'border-ember text-ember' : 'border-line text-muted'}`}>{item.text}</a>
        </li>
      ))}
    </ol>
  );
  return (
    <nav aria-label="Table of contents" className="lg:sticky lg:top-24">
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="flex w-full items-center justify-between rounded-xl border border-line bg-panel px-4 py-3 text-left text-sm font-semibold lg:hidden">
        On this page <span aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
      <div className={`${open ? 'mt-3 block' : 'hidden'} lg:mt-0 lg:block`}>
        <p className="eyebrow mb-3 hidden lg:block">On this page</p>
        {list}
      </div>
    </nav>
  );
}
