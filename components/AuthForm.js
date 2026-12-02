'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/api';

export default function AuthForm({ mode }) {
  const router = useRouter();
  const isSignup = mode === 'signup';
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', city: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function update(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const endpoint = isSignup ? '/api/auth/signup' : '/api/auth/login';
      const body = isSignup ? form : { email: form.email, password: form.password };
      const { user } = await api(endpoint, { method: 'POST', body });
      router.push(user.role === 'admin' ? '/dashboard' : '/books');
      router.refresh();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <section className="auth-wrap">
      <div className="panel auth-card">
        <span className="eyebrow">{isSignup ? 'Naya Account' : 'Welcome Back'}</span>
        <h1 style={{ fontSize: '2rem', marginTop: 6 }}>{isSignup ? 'Kitaab Ghar Join Karein' : 'Login Karein'}</h1>
        <p className="meta" style={{ marginBottom: 22 }}>
          {isSignup ? 'Apni kitaabein bechein aur doosron ki kitaabein khareedein.' : 'Apne account mein wapas aayein.'}
        </p>

        {error && <div className="alert error">{error}</div>}

        <form onSubmit={submit}>
          {isSignup && (
            <>
              <div className="field">
                <label>Full Name</label>
                <input className="input" required value={form.name} onChange={(e) => update('name', e.target.value)} />
              </div>
              <div className="field">
                <label>Phone</label>
                <input className="input" required value={form.phone} onChange={(e) => update('phone', e.target.value)} />
              </div>
              <div className="field">
                <label>City</label>
                <input className="input" required value={form.city} onChange={(e) => update('city', e.target.value)} />
              </div>
            </>
          )}
          <div className="field">
            <label>Email</label>
            <input className="input" type="email" required value={form.email} onChange={(e) => update('email', e.target.value)} />
          </div>
          <div className="field">
            <label>Password</label>
            <input className="input" type="password" required minLength={6} value={form.password} onChange={(e) => update('password', e.target.value)} />
          </div>
          <button className="btn btn-navy" style={{ width: '100%' }} disabled={busy}>
            {busy ? 'Please wait...' : isSignup ? 'Create Account' : 'Login'}
          </button>
        </form>

        <p className="meta" style={{ textAlign: 'center', marginTop: 20 }}>
          {isSignup ? 'Account hai?' : 'Naya user ho?'}{' '}
          <Link href={isSignup ? '/login' : '/signup'} style={{ color: 'var(--gold)', fontWeight: 700 }}>
            {isSignup ? 'Login karein' : 'Sign up karein'}
          </Link>
        </p>
      </div>
    </section>
  );
}
