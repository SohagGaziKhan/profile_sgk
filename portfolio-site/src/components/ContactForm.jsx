import { useState } from 'react';
import { requestApi } from '../api/client.js';

const initialForm = { name: '', email: '', subject: '', message: '', website: '' };

export default function ContactForm() {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState({ message: '', error: false, sending: false });

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setStatus({ message: 'Sending your message…', error: false, sending: true });
    try {
      const result = await requestApi('contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      setForm(initialForm);
      setStatus({ message: result.message || 'Your message has been received.', error: false, sending: false });
    } catch (error) {
      setStatus({ message: `Message was not sent: ${error.message}`, error: true, sending: false });
    }
  }

  const inputClass = 'w-full rounded-xl border border-line bg-panel px-4 py-3 text-sm text-white outline-none transition placeholder:text-muted focus:border-ember focus:ring-1 focus:ring-ember';

  return (
    <form onSubmit={submit} className="mx-auto grid max-w-2xl gap-4 text-left">
      <label className="sr-only" htmlFor="contact-name">Your name</label>
      <input id="contact-name" name="name" autoComplete="name" required maxLength={120} value={form.name} onChange={updateField} placeholder="Your name" className={inputClass} />
      <label className="sr-only" htmlFor="contact-email">Your email</label>
      <input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} value={form.email} onChange={updateField} placeholder="Your email" className={inputClass} />
      <label className="sr-only" htmlFor="contact-subject">Subject</label>
      <input id="contact-subject" name="subject" maxLength={200} value={form.subject} onChange={updateField} placeholder="Subject (optional)" className={inputClass} />
      <label className="sr-only" htmlFor="contact-message">Your message</label>
      <textarea id="contact-message" name="message" rows={6} required minLength={10} maxLength={5000} value={form.message} onChange={updateField} placeholder="Tell me about your project" className={inputClass} />
      <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
        <label htmlFor="contact-website">Leave this field empty</label>
        <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={updateField} />
      </div>
      <button type="submit" className="accent-button w-full sm:w-fit" disabled={status.sending}>
        {status.sending ? 'Sending…' : 'Send message'} <span aria-hidden="true" className="ml-2">↗</span>
      </button>
      <p role="status" aria-live="polite" className={`min-h-6 text-sm ${status.error ? 'text-orange-300' : 'text-muted'}`}>
        {status.message}
      </p>
    </form>
  );
}
