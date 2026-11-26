import Reveal from '../common/Reveal.jsx';
import SectionHeading from '../SectionHeading.jsx';

/** Standard homepage section wrapper: anchor id (for nav links), layout order from the CMS, heading and reveal. */
export default function Section({ id, order, eyebrow, title, highlight, description, children, className = '', heading = true }) {
  return (
    <section id={id} style={{ order }} className={`page-gutter py-16 sm:py-24 ${className}`}>
      {heading && <Reveal><SectionHeading as="h2" size="section" eyebrow={eyebrow} title={title} highlight={highlight} description={description} /></Reveal>}
      {children}
    </section>
  );
}

export function SectionMoreLink({ href, label }) {
  return <p className="mt-8 text-center"><a href={href} className="text-sm font-semibold text-flame hover:text-white">{label} →</a></p>;
}
