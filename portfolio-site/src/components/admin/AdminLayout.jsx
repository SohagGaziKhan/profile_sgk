import { useState } from 'react';
import { useAdminAuth } from '../../auth/AuthContext.jsx';
import { navigate } from '../../router/index.js';

const links = [
  ['admin/dashboard', 'Overview'],
  ['admin/settings', 'Website settings'],
  ['admin/blogs', 'Blog'],
  ['admin/content', 'Portfolio content'],
  ['admin/messages', 'Messages'],
  ['admin/password', 'Password'],
];

export default function AdminLayout({ page, admin, children }) {
  const auth = useAdminAuth();
  const [logoutError, setLogoutError] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  async function logout() {
    setLogoutError('');
    try {
      await auth.logout();
      navigate('/admin/login');
    } catch (error) {
      setLogoutError(error.message);
    }
  }

  return (
    <div className="min-h-screen bg-ink text-white md:flex">
      <aside className={`${menuOpen ? 'block' : 'hidden'} fixed inset-y-0 left-0 z-50 w-72 border-r border-line bg-panel p-5 md:sticky md:top-0 md:block md:h-screen`}>
        <a href="/admin/dashboard" className="font-heading text-2xl font-bold uppercase tracking-widest">
          Admin<span className="text-ember">.</span>
        </a>
        <p className="mt-2 truncate text-xs text-muted">{admin.name} · {admin.email}</p>
        <nav className="mt-9 space-y-2" aria-label="Admin navigation">
          {links.map(([href, label]) => (
            <a key={href} href={`/${href}`} onClick={() => setMenuOpen(false)} className={`block rounded-xl px-4 py-3 text-sm transition ${page === href ? 'bg-ember/15 text-flame' : 'text-muted hover:bg-white/5 hover:text-white'}`}>
              {label}
            </a>
          ))}
          <a href="/" className="block rounded-xl px-4 py-3 text-sm text-muted transition hover:bg-white/5 hover:text-white">View website ↗</a>
        </nav>
        <button type="button" className="absolute bottom-6 left-5 right-5 rounded-xl border border-line px-4 py-3 text-left text-sm text-muted hover:border-ember hover:text-white" onClick={logout}>
          Sign out
        </button>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between border-b border-line bg-ink/90 px-5 backdrop-blur md:px-8">
          <button type="button" className="rounded-lg border border-line px-3 py-2 text-sm md:hidden" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen}>
            {menuOpen ? 'Close menu' : 'Menu'}
          </button>
          <p className="hidden text-sm text-muted md:block">Portfolio control panel</p>
          <span className="text-sm text-white">{admin.name}</span>
        </header>
        {(logoutError || auth.error) && <p role="alert" className="mx-5 mt-5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200 md:mx-8">{logoutError || auth.error}</p>}
        <main className="mx-auto max-w-7xl p-5 md:p-8">{children}</main>
      </div>
      {menuOpen && <button className="fixed inset-0 z-40 bg-black/60 md:hidden" aria-label="Close admin menu" onClick={() => setMenuOpen(false)} />}
    </div>
  );
}
