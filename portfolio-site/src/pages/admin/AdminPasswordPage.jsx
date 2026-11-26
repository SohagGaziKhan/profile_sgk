import { useState } from 'react';
import { requestApi } from '../../api/client.js';
import SaveStatus from '../../components/admin/SaveStatus.jsx';

export default function AdminPasswordPage() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '' });
  const [notice, setNotice] = useState({ message: '', error: false });
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setNotice({ message: '', error: false });
    try {
      const { message } = await requestApi('auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      setForm({ currentPassword: '', newPassword: '' });
      setNotice({ message: message || 'Password changed. Other active sessions were signed out.', error: false });
    } catch (error) {
      setNotice({ message: error.message, error: true });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="max-w-2xl">
      <p className="eyebrow">Account security</p>
      <h1 className="mt-2 font-heading text-4xl font-bold uppercase">Change <span className="text-ember">password.</span></h1>
      <form className="mt-7 space-y-5 rounded-2xl border border-line bg-panel p-5 sm:p-7" onSubmit={submit}>
        <label className="block text-sm text-muted">Current password
          <input type="password" autoComplete="current-password" required value={form.currentPassword} onChange={(event) => setForm((current) => ({ ...current, currentPassword: event.target.value }))} className="mt-2 w-full rounded-xl border border-line bg-ink px-4 py-3 text-white outline-none focus:border-ember" />
        </label>
        <label className="block text-sm text-muted">New password
          <input type="password" autoComplete="new-password" minLength={12} maxLength={72} required value={form.newPassword} onChange={(event) => setForm((current) => ({ ...current, newPassword: event.target.value }))} className="mt-2 w-full rounded-xl border border-line bg-ink px-4 py-3 text-white outline-none focus:border-ember" />
        </label>
        <p className="text-xs leading-5 text-muted">Use 12–72 characters with uppercase, lowercase and a number.</p>
        <SaveStatus {...notice} />
        <button type="submit" className="accent-button" disabled={saving}>{saving ? 'Updating…' : 'Change password'}</button>
      </form>
    </section>
  );
}
