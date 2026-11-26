import { resolveAssetUrl } from '../../api/client.js';
import useApiResource from '../../hooks/useApiResource.js';

const ICONS = {
  github: 'M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.4-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z',
  linkedin: 'M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.5h4v11H3v-11Zm7 0h3.8v1.5h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1v5.45h-4v-4.83c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.91h-4v-11Z',
  facebook: 'M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.95.4-1.7 1.75-1.7H17V3.8c-.3 0-1.3-.15-2.4-.15-2.4 0-4.1 1.45-4.1 4.2v2.65H7.7v3.3h2.8V22h3Z',
  instagram: 'M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2Zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4h-9ZM12 7.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm5-3.2a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Z',
  youtube: 'M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.3 5 12 5 12 5s-6.3 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2C2 8.76 2 12 2 12s0 3.24.4 4.8a2.5 2.5 0 0 0 1.76 1.77C5.7 19 12 19 12 19s6.3 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77C22 15.24 22 12 22 12s0-3.24-.4-4.8ZM10 15V9l5.2 3L10 15Z',
  twitter: 'M17.75 3h3.1l-6.77 7.74L22 21h-6.24l-4.89-6.4L5.27 21H2.16l7.24-8.28L2 3h6.4l4.42 5.84L17.75 3Zm-1.09 16.14h1.72L7.4 4.76H5.55l11.11 14.38Z',
};
export function SocialIcon({ platform }) {
  const path = ICONS[platform];
  if (!path) return <span aria-hidden="true" className="text-sm font-bold">↗</span>;
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-current"><path d={path} /></svg>;
}

/** Public social links. `variant="icons"` renders compact round buttons; `cards` renders labelled cards. */
export function useSocialLinks() {
  return useApiResource('social-links?limit=100');
}

export function SocialIconRow({ links, className = '' }) {
  return (
    <ul className={`flex flex-wrap gap-3 ${className}`}>
      {links.slice(0, 6).map((item) => {
        const href = resolveAssetUrl(item.url);
        if (!href) return null;
        const label = item.label || item.platform;
        return (
          <li key={item._id || item.url}>
            <a href={href} target="_blank" rel="noreferrer noopener" aria-label={`${label} (opens in a new tab)`} title={label} className="grid h-11 w-11 place-items-center rounded-full border border-line text-white/80 transition hover:border-ember hover:text-flame focus:outline-none focus-visible:ring-2 focus-visible:ring-flame">
              <SocialIcon platform={item.platform} />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
