import { useEffect, useState } from 'react';
import { resolveAssetUrl } from '../api/client.js';

const defaultLinks = [
  { label: 'Home', href: '/', visible: true },
  { label: 'About', href: '/about', visible: true },
  { label: 'Skills', href: '/skills', visible: true },
  { label: 'Experience', href: '/experience', visible: true },
  { label: 'Projects', href: '/projects', visible: true },
  { label: 'Blog', href: '/blog', visible: true },
  { label: 'Contact', href: '/contact', visible: true },
];

/** Links saved with the older hash router (#about, #blog …) are mapped to the new paths. */
const LEGACY = { '#home': '/', '#about': '/#about', '#services': '/#services', '#blog': '/blog', '#contact': '/contact', '#cybersecurity': '/cybersecurity', '#web-development': '/web-development', '#seo': '/seo' };
const publicHref = (href) => LEGACY[href] || href || '/';

export default function Navbar({ route, pathname, hash, name, logo, navigation }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const logoUrl = resolveAssetUrl(logo);
  const links = (navigation?.length ? navigation : defaultLinks).filter((link) => link.visible !== false);
  const hireMeIndex = links.findIndex((l) => /hire/i.test(l.label));
  const navLinks = hireMeIndex >= 0 ? links.filter((_, i) => i !== hireMeIndex) : links;
  const hire = hireMeIndex >= 0 ? links[hireMeIndex] : { label: 'Hire Me', href: '/contact' };

  // Active section indication on the homepage.
  useEffect(() => {
    if (route !== 'home') { setActiveSection(''); return undefined; }
    const ids = navLinks.map((l) => publicHref(l.href)).filter((h) => h.startsWith('/#')).map((h) => h.slice(2));
    const observer = new IntersectionObserver((entries) => {
      const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (hit) setActiveSection(hit.target.id);
    }, { rootMargin: '-35% 0px -55% 0px', threshold: [0, 0.2, 0.6] });
    const attach = () => ids.forEach((id) => { const el = document.getElementById(id); if (el) observer.observe(el); });
    attach();
    const retry = window.setTimeout(attach, 1500); // sections mount after their API data arrives
    return () => { observer.disconnect(); window.clearTimeout(retry); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route, links.length]);

  function isActive(href) {
    const target = publicHref(href);
    if (target.startsWith('/#')) return route === 'home' && (activeSection === target.slice(2) || hash === target.slice(2));
    if (target === '/') return route === 'home' && !activeSection;
    return pathname === target || pathname.startsWith(`${target}/`);
  }

  const itemClass = (active) => `rounded-lg px-3 py-2 text-sm transition hover:text-flame focus:outline-none focus-visible:ring-2 focus-visible:ring-flame md:px-0 md:py-1 ${active ? 'text-ember' : 'text-white/70'}`;

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-navbar/85 pt-[env(safe-area-inset-top,0px)] backdrop-blur-xl">
      <nav className="page-gutter flex min-h-[72px] items-center justify-between gap-5" aria-label="Main navigation">
        <a href="/" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 font-heading text-xl font-bold uppercase tracking-[.1em] text-white sm:text-2xl">
          {logoUrl && <img src={logoUrl} alt="" className="h-9 w-9 rounded-lg object-cover" />}
          {name || 'Sohag Gazi Khan'}<span className="text-ember">.</span>
        </a>
        <button type="button" className="grid h-10 w-10 place-items-center rounded-lg border border-line text-xl text-white md:hidden" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} aria-controls="primary-menu" onClick={() => setMenuOpen((open) => !open)}>
          {menuOpen ? '×' : '☰'}
        </button>
        <div id="primary-menu" className={`${menuOpen ? 'flex' : 'hidden'} absolute left-0 right-0 top-full flex-col gap-1 border-b border-line bg-ink p-5 md:static md:flex md:flex-row md:items-center md:gap-6 md:border-0 md:bg-transparent md:p-0`}>
          {navLinks.map((link, index) => {
            const href = publicHref(link.href);
            const external = link.openInNewTab || /^https?:\/\//i.test(href);
            const active = isActive(link.href);
            return (
              <a key={`${link.label}-${index}`} href={href} onClick={() => setMenuOpen(false)} target={external ? '_blank' : undefined} rel={external ? 'noreferrer noopener' : undefined} aria-current={active ? 'page' : undefined} className={itemClass(active)}>
                {link.label}
              </a>
            );
          })}
          <a href={publicHref(hire.href)} onClick={() => setMenuOpen(false)} className="accent-button mt-2 md:mt-0">
            {hire.label} <span aria-hidden="true" className="ml-2">↗</span>
          </a>
        </div>
      </nav>
    </header>
  );
}
