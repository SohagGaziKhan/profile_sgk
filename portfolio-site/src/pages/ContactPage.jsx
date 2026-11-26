import ContactSection from '../components/contact/ContactSection.jsx';
import useSeo from '../hooks/useSeo.js';
import PageHero from '../components/hero/PageHero.jsx';

export default function ContactPage({ profile, site }) {
  useSeo({ title: 'Contact & Hire Me | Sohag Gazi Khan', description: 'Get in touch about full-stack development, security assessments or SEO work.', path: '/contact' });
  return <div className="flex flex-col"><PageHero site={site} eyebrow="Start a conversation" title="Let's work" highlight="together." description="Tell me what you are building, and let's find the right way to bring it to life." /><ContactSection profile={profile} id="contact" /></div>;
}
