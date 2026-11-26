import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { requestApi, setCsrfToken } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState({ loading: true, admin: null, error: '' });

  useEffect(() => {
    let active = true;
    const onExpired = () => {
      setCsrfToken('');
      setSession({ loading: false, admin: null, error: 'Your admin session expired. Please sign in again.' });
    };
    window.addEventListener('portfolio:auth-expired', onExpired);

    requestApi('auth/status')
      .then(({ data }) => {
        if (!active) return;
        setCsrfToken(data.csrfToken);
        setSession({ loading: false, admin: data.authenticated ? data.admin : null, error: '' });
      })
      .catch((error) => {
        if (active) setSession({ loading: false, admin: null, error: error.message });
      });

    return () => {
      active = false;
      window.removeEventListener('portfolio:auth-expired', onExpired);
    };
  }, []);

  const value = useMemo(() => ({
    ...session,
    async login(email, password) {
      const { data } = await requestApi('auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      setCsrfToken(data.csrfToken);
      setSession({ loading: false, admin: data.admin, error: '' });
      return data.admin;
    },
    async logout() {
      await requestApi('auth/logout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      setCsrfToken('');
      setSession({ loading: false, admin: null, error: '' });
    },
  }), [session]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAdminAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAdminAuth must be used inside AuthProvider');
  return context;
}
