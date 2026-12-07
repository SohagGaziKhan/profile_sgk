import { useEffect, useState } from 'react';

const NAV_EVENT = 'portfolio:navigate';
const LEGACY_TOP = new Set(['blog', 'contact', 'services', 'cybersecurity', 'web-development', 'seo', 'skills', 'experience']);

/** Old hash URLs (#project/x, #admin/login …) become real paths. #about/#home stay as section anchors on "/". */
export function bootstrapLegacyRoutes() {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (!hash || window.location.pathname !== '/') return;
  let path = null;
  if (hash === 'admin') path = '/admin/dashboard';
  else if (/^project\/[\w-]+$/.test(hash)) path = `/projects/${hash.slice(8)}`;
  else if (/^(admin\/[\w-]+|blog\/[\w-]+|services\/[\w-]+)$/.test(hash)) path = `/${hash}`;
  else if (LEGACY_TOP.has(hash)) path = `/${hash}`;
  if (path) window.history.replaceState(null, '', path);
}

function read() {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  return { pathname, hash: window.location.hash.replace(/^#/, ''), search: window.location.search };
}

export function navigate(to, { replace = false } = {}) {
  const url = new URL(to, window.location.origin);
  const next = `${url.pathname}${url.search}${url.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (next !== current) window.history[replace ? 'replaceState' : 'pushState'](null, '', next);
  window.dispatchEvent(new Event(NAV_EVENT));
}

export function useLocation() {
  const [location, setLocation] = useState(read);
  useEffect(() => {
    const update = () => setLocation(read());
    window.addEventListener('popstate', update);
    window.addEventListener(NAV_EVENT, update);
    return () => {
      window.removeEventListener('popstate', update);
      window.removeEventListener(NAV_EVENT, update);
    };
  }, []);
  return location;
}

/** Turns clicks on same-origin <a href="/…"> into history navigation (no page reload). */
export function installLinkInterception() {
  const onClick = (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = event.target.closest?.('a[href]');
    if (!anchor || (anchor.target && anchor.target !== '_self') || anchor.hasAttribute('download')) return;
    let url;
    try { url = new URL(anchor.href, window.location.href); } catch { return; }
    if (url.origin !== window.location.origin || url.pathname.startsWith('/uploads')) return;
    event.preventDefault();
    navigate(`${url.pathname}${url.search}${url.hash}`);
  };
  document.addEventListener('click', onClick);
  return () => document.removeEventListener('click', onClick);
}

/** Scroll to the hash target (waiting for async content), otherwise to the top on a new page. */
export function useScrollManager({ pathname, hash }) {
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return undefined;
    }
    let tries = 0;
    let timer;
    const attempt = () => {
      const el = document.getElementById(hash);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else if (tries < 25) { tries += 1; timer = window.setTimeout(attempt, 120); }
    };
    attempt();
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);
}

export function matchRoute(pathname) {
  const p = pathname.toLowerCase();
  if (p === '/owner-login') return { key: 'admin/login' };
  if (p === '/' || p === '/home') return { key: 'home' };
  const simple = { '/about': 'about', '/skills': 'skills', '/experience': 'experience', '/projects': 'projects', '/services': 'services', '/blog': 'blog', '/contact': 'contact', '/cybersecurity': 'cybersecurity', '/web-development': 'web-development', '/seo': 'seo' };
  if (simple[p]) return { key: simple[p] };
  let m = pathname.match(/^\/projects\/([\w-]+)$/); if (m) return { key: 'project', slug: m[1].toLowerCase() };
  m = pathname.match(/^\/blog\/([\w-]+)$/); if (m) return { key: 'blogPost', slug: m[1].toLowerCase() };
  m = pathname.match(/^\/services\/([\w-]+)$/); if (m) return { key: 'service', slug: m[1].toLowerCase() };
  if (p === '/admin') return { key: 'admin/dashboard' };
  m = p.match(/^\/admin\/([\w-]+)$/); if (m) return { key: `admin/${m[1]}` };
  return { key: 'notFound' };
}
