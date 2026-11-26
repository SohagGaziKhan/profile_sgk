import { resolveAssetUrl } from '../api/client.js';
import { SocialIconRow, useSocialLinks } from './home/SocialLinks.jsx';
import { whatsappLink } from '../utils/format.js';

const NAV = [['Home', '/'], ['About', '/#about'], ['Experience', '/#experience'], ['Projects', '/#projects'], ['Blog', '/blog'], ['Contact', '/contact']];

export default function Footer({ name, layout, profile }) {
  const social = useSocialLinks();
  const data = profile?.data;
  const resume = resolveAssetUrl(data?.resumeUrl);
  const whatsapp = whatsappLink(data?.whatsapp);
  const extra = layout?.links || [];
  return (
    <footer className="border-t border-line bg-footer py-12 text-sm text-muted">
      <div className="page-gutter grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-heading text-2xl font-bold uppercase tracking-[.1em] text-white">{name || 'Sohag Gazi Khan'}<span className="text-ember">.</span></p>
          {(data?.headline || data?.introduction) && <p className="mt-3 max-w-sm leading-6">{data.headline || data.introduction}</p>}
          {social.data?.length > 0 && layout?.showSocialLinks !== false && <SocialIconRow links={social.data} className="mt-5" />}
        </div>
        <nav aria-label="Footer navigation">
          <p className="eyebrow mb-4">Navigate</p>
          <ul className="space-y-2">
            {NAV.map(([label, href]) => <li key={label}><a className="hover:text-flame" href={href}>{label}</a></li>)}
            {extra.map((link) => <li key={link.label}><a className="hover:text-flame" href={link.href} target={/^https?:\/\//i.test(link.href) ? '_blank' : undefined} rel={/^https?:\/\//i.test(link.href) ? 'noreferrer noopener' : undefined}>{link.label}</a></li>)}
            {resume && <li><a className="hover:text-flame" href={resume} target="_blank" rel="noreferrer noopener" download>Resume</a></li>}
          </ul>
        </nav>
        <div>
          <p className="eyebrow mb-4">Contact</p>
          <ul className="space-y-2">
            {data?.email && <li><a className="hover:text-flame" href={`mailto:${data.email}`}>{data.email}</a></li>}
            {whatsapp && <li><a className="hover:text-flame" href={whatsapp} target="_blank" rel="noreferrer noopener">WhatsApp: {data.whatsapp}</a></li>}
            {data?.location && <li>{data.location}</li>}
          </ul>
        </div>
      </div>
      <div className="page-gutter mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6 text-xs">
        <p>{layout?.text || `© ${new Date().getFullYear()} ${name || 'Sohag Gazi Khan'}. All rights reserved.`}</p>
        <div className="flex items-center gap-5">
          <a href="/admin/login" className="text-muted/70 hover:text-flame">Admin sign in</a>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="hover:text-flame">Back to top ↑</button>
        </div>
      </div>
    </footer>
  );
}
