import ContactForm from '../ContactForm.jsx';
import Section from '../home/Section.jsx';
import useApiResource from '../../hooks/useApiResource.js';
import { AVAILABILITY_LABELS, whatsappLink } from '../../utils/format.js';

export default function ContactSection({ profile, order, id = "contact" }) {
  const info = useApiResource('contact/info');
  const data = profile.data;
  const email = info.data?.email || data?.email;
  const whatsapp = whatsappLink(data?.whatsapp);
  const availability = info.data?.availability || AVAILABILITY_LABELS[data?.professionalStatus];
  const location = data?.location || info.data?.address;
  return (
    <Section id={id} order={order} eyebrow="Contact & hire me" title="Let's build" highlight="something." description="Tell me about your project, security review or SEO goal.">
      <div className="mx-auto mb-10 flex max-w-3xl flex-wrap items-center justify-center gap-3 text-sm">
        {availability && <span className="inline-flex items-center gap-2 rounded-full border border-ember/40 px-4 py-2 text-flame"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-ember" />{availability}</span>}
        {email && <a className="rounded-full border border-line px-4 py-2 text-muted transition hover:border-ember hover:text-white" href={`mailto:${email}`}>{email}</a>}
        {whatsapp && <a className="rounded-full border border-line px-4 py-2 text-muted transition hover:border-ember hover:text-white" href={whatsapp} target="_blank" rel="noreferrer noopener">WhatsApp</a>}
        {location && <span className="rounded-full border border-line px-4 py-2 text-muted">{location}</span>}
      </div>
      <ContactForm />
      {info.error && <p role="status" className="mt-5 text-center text-sm text-orange-300">Contact details unavailable: {info.error}</p>}
    </Section>
  );
}
