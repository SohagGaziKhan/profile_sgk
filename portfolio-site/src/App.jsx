import { useEffect } from 'react';
import AdminLayout from './components/admin/AdminLayout.jsx';
import AdminDashboardPage from './pages/admin/AdminDashboardPage.jsx';
import AdminLoginPage from './pages/admin/AdminLoginPage.jsx';
import AdminSettingsPage from './pages/admin/AdminSettingsPage.jsx';
import AdminBlogsPage from './pages/admin/AdminBlogsPage.jsx';
import AdminContentPage from './pages/admin/AdminContentPage.jsx';
import AdminMessagesPage from './pages/admin/AdminMessagesPage.jsx';
import AdminPasswordPage from './pages/admin/AdminPasswordPage.jsx';
import Footer from './components/Footer.jsx';
import Navbar from './components/Navbar.jsx';
import AboutPage from './pages/AboutPage.jsx';
import SkillsPage from './pages/SkillsPage.jsx';
import ExperiencePage from './pages/ExperiencePage.jsx';
import BlogPage from './pages/BlogPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import HomePage from './pages/HomePage.jsx';
import ServicesPage from './pages/ServicesPage.jsx';
import ProjectsPage from './pages/ProjectsPage.jsx';
import ProjectDetailsPage from './pages/ProjectDetailsPage.jsx';
import BlogDetailsPage from './pages/BlogDetailsPage.jsx';
import ServiceDetailsPage from './pages/ServiceDetailsPage.jsx';
import ProfessionalDomainPage from './pages/ProfessionalDomainPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import useApiResource from './hooks/useApiResource.js';
import useSeo from './hooks/useSeo.js';
import { useAdminAuth } from './auth/AuthContext.jsx';
import { applyTheme } from './utils/theme.js';
import { resolveAssetUrl } from './api/client.js';
import { matchRoute, navigate, useLocation, useScrollManager } from './router/index.js';

const pageTitles = { skills: 'Skills', experience: 'Experience', services: 'Services', cybersecurity: 'Cybersecurity', 'web-development': 'Web Development', seo: 'SEO' };

export default function App() {
  const location = useLocation();
  const route = matchRoute(location.pathname);
  const page = route.key;
  const auth = useAdminAuth();
  const profile = useApiResource('profile');
  const site = useApiResource('site');
  const theme = useApiResource('theme');
  const layout = useApiResource('layout');
  const seo = useApiResource('seo');
  const name = site.data?.siteName || profile.data?.fullName || 'Sohag Gazi Khan';
  const isAdminPage = page.startsWith('admin/');

  useScrollManager(location);

  // Admin pages are never indexed. Home/blog/project pages set their own metadata; the rest use this generic one.
  const staticTitle = pageTitles[page] ? `${pageTitles[page]} | ${name}` : undefined;
  const pageSeo = seo.data?.pages?.[page] || seo.data?.global;
  useSeo(isAdminPage
    ? { title: `Admin | ${name}`, description: '', noindex: true }
    : ['home', 'about', 'skills', 'experience', 'projects', 'blog', 'contact', 'project', 'blogPost', 'notFound'].includes(page)
      ? { title: undefined }
      : { title: pageSeo?.fullTitle || pageSeo?.metaTitle || staticTitle, description: pageSeo?.metaDescription, path: location.pathname });

  useEffect(() => {
    const update = () => applyTheme(theme.data);
    update();
    window.addEventListener('portfolio:theme-change', update);
    return () => window.removeEventListener('portfolio:theme-change', update);
  }, [theme.data]);

  useEffect(() => {
    const logoUrl = resolveAssetUrl(site.data?.logo);
    let icon = document.querySelector('link[rel="icon"]');
    if (!icon) { icon = document.createElement('link'); icon.rel = 'icon'; document.head.appendChild(icon); }
    if (logoUrl) icon.href = logoUrl;
  }, [site.data?.logo]);

  const loggedInAtLogin = page === 'admin/login' && !auth.loading && auth.admin;
  useEffect(() => { if (loggedInAtLogin) navigate('/admin/dashboard', { replace: true }); }, [loggedInAtLogin]);

  if (isAdminPage) {
    if (auth.loading || loggedInAtLogin) return <AdminLoading />;
    if (page === 'admin/login') return <AdminLoginPage />;
    if (!auth.admin) return <AdminLoginPage sessionError={auth.error} />;

    const adminPages = {
      'admin/dashboard': <AdminDashboardPage />,
      'admin/settings': <AdminSettingsPage />,
      'admin/blogs': <AdminBlogsPage />,
      'admin/content': <AdminContentPage />,
      'admin/messages': <AdminMessagesPage />,
      'admin/password': <AdminPasswordPage />,
    };
    return <AdminLayout page={page} admin={auth.admin}>{adminPages[page] || <AdminDashboardPage />}</AdminLayout>;
  }

  const pages = {
    home: <HomePage profile={profile} site={site.data} layout={layout.data} seo={seo.data?.pages?.home || seo.data?.global} />,
    about: <AboutPage profile={profile} site={site.data} />,
    skills: <SkillsPage site={site.data} />,
    experience: <ExperiencePage site={site.data} />,
    projects: <ProjectsPage site={site.data} />,
    services: <ServicesPage site={site.data} />,
    blog: <BlogPage site={site.data} />,
    contact: <ContactPage profile={profile} site={site.data} />,
    cybersecurity: <ProfessionalDomainPage domain="cybersecurity" site={site.data} />,
    'web-development': <ProfessionalDomainPage domain="web-development" site={site.data} />,
    seo: <ProfessionalDomainPage domain="seo" site={site.data} />,
    project: <ProjectDetailsPage slug={route.slug} site={site.data} />,
    blogPost: <BlogDetailsPage slug={route.slug} profile={profile} site={site.data} />,
    service: <ServiceDetailsPage slug={route.slug} site={site.data} />,
    notFound: <NotFoundPage site={site.data} />,
  };

  return (
    <div className="min-h-screen bg-ink text-white">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-ember focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
      <Navbar route={page} pathname={location.pathname} hash={location.hash} name={name} logo={site.data?.logo} navigation={layout.data?.navigation} />
      <main id="main" key={`${page}-${route.slug || ''}`} className="animate-rise pt-[72px]">{pages[page]}</main>
      <Footer name={name} layout={layout.data?.footer} profile={profile} />
    </div>
  );
}

function AdminLoading() {
  return <main className="grid min-h-screen place-items-center bg-ink text-muted" role="status">Loading admin session…</main>;
}
