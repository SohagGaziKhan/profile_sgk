export default function SectionHeading({ eyebrow, title, highlight, description, centered = true, as: Tag = 'h1', size = 'page' }) {
  const sizeClass = size === 'section' ? 'font-heading text-4xl font-bold uppercase leading-[.98] sm:text-6xl' : 'section-title';
  return (
    <div className={`${centered ? 'mx-auto text-center' : 'text-left'} mb-10 max-w-3xl`}>
      {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
      <Tag className={sizeClass}>
        {title} {highlight && <span className="text-ember">{highlight}</span>}
      </Tag>
      {description && <p className="mt-5 text-base leading-7 text-muted sm:text-lg">{description}</p>}
    </div>
  );
}
