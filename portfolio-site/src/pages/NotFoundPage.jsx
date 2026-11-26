import useSeo from '../hooks/useSeo.js';
import PageHero from '../components/hero/PageHero.jsx';

export default function NotFoundPage({ site }) {
  useSeo({ title: 'Page not found', description: 'This page does not exist.', noindex: true });
  return (
    <PageHero site={site} eyebrow="Error 404" title="Page" highlight="not found." description="The page you are looking for does not exist or has moved." actions={<a href="/" className="accent-button">Back to home</a>} />
  );
}
