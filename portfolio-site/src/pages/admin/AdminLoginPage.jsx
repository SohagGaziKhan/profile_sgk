import { useState } from 'react';
import { useAdminAuth } from '../../auth/AuthContext.jsx';
import { navigate } from '../../router/index.js';

export default function AdminLoginPage({ sessionError = '' }) {
  const auth = useAdminAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await auth.login(email, password);
      navigate('/admin/dashboard');
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[radial-gradient(ellipse_at_50%_20%,rgba(255,90,31,.18),transparent_55%)] px-5 py-12">
      <section className="w-full max-w-md rounded-2xl border border-line bg-panel p-7 shadow-glow sm:p-9">
        <a href="/" className="text-sm text-muted hover:text-flame">← Back to portfolio</a>
        <p className="eyebrow mt-8">Private area</p>
        <h1 className="mt-2 font-heading text-4xl font-bold uppercase">Admin <span className="text-ember">sign in.</span></h1>
        <p className="mt-3 text-sm leading-6 text-muted">Sign in with the Super Admin account created by the backend seeder.</p>
        <form className="mt-7 space-y-4" onSubmit={submit}>
          <label className="block text-sm text-muted" htmlFor="admin-email">Email</label>
          <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-xl border border-line bg-ink px-4 py-3 outline-none focus:border-ember" />
          <label className="block text-sm text-muted" htmlFor="admin-password">Password</label>
          <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-line bg-ink px-4 py-3 outline-none focus:border-ember" />
          {(error || sessionError) && <p role="alert" className="text-sm text-red-300">{error || sessionError}</p>}
          <button className="accent-button w-full" type="submit" disabled={submitting}>{submitting ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <p className="mt-5 text-xs leading-5 text-muted">No public sign-up is available. Create or recover the admin account using the server's secure setup instructions.</p>
      </section>
    </main>
  );
}
