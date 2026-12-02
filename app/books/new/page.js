'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

const SUBJECTS = ['Computer Science', 'Engineering', 'Medical', 'Commerce', 'Literature', 'Islamic Studies', 'General'];
const CONDITIONS = ['New', 'Like New', 'Good', 'Fair'];
const EMOJIS = ['📘', '💻', '⚙️', '📊', '🩺', '📖', '🧪', '📐'];

export default function NewBookPage() {
  const router = useRouter();
  const [user, setUser] = useState(undefined);
  const [form, setForm] = useState({
    title: '', author: '', subject: 'General', condition: 'Good', price: '', description: '', cover: '📘',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/api/auth/me').then((d) => {
      if (!d.user) router.replace('/login');
      setUser(d.user);
    });
  }, [router]);

  function update(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { book } = await api('/api/books', { method: 'POST', body: form });
      router.push(`/books/${book._id}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  if (!user) return <section className="section"><div className="container empty">Loading...</div></section>;

  return (
    <section className="section" style={{ paddingTop: 40 }}>
      <div className="container" style={{ maxWidth: 820 }}>
        <span className="eyebrow">Listing</span>
        <h1 style={{ fontSize: '2.2rem', marginTop: 6 }}>Apni Kitaab Bechein</h1>
        <div className="panel" style={{ marginTop: 20 }}>
          {error && <div className="alert error">{error}</div>}
          <form onSubmit={submit} className="form-grid">
            <div className="field">
              <label>Book Title</label>
              <input className="input" required value={form.title} onChange={(e) => update('title', e.target.value)} />
            </div>
            <div className="field">
              <label>Author</label>
              <input className="input" required value={form.author} onChange={(e) => update('author', e.target.value)} />
            </div>
            <div className="field">
              <label>Subject</label>
              <select className="select" value={form.subject} onChange={(e) => update('subject', e.target.value)}>
                {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Condition</label>
              <select className="select" value={form.condition} onChange={(e) => update('condition', e.target.value)}>
                {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Price (Rs.)</label>
              <input className="input" type="number" min="0" required value={form.price} onChange={(e) => update('price', e.target.value)} />
            </div>
            <div className="field">
              <label>Cover Icon</label>
              <select className="select" value={form.cover} onChange={(e) => update('cover', e.target.value)}>
                {EMOJIS.map((em) => <option key={em}>{em}</option>)}
              </select>
            </div>
            <div className="field full">
              <label>Description</label>
              <textarea className="textarea" maxLength={500} value={form.description} onChange={(e) => update('description', e.target.value)} placeholder="Edition, condition details, notes..." />
            </div>
            <div className="full">
              <button className="btn btn-gold" disabled={busy}>{busy ? 'Publishing...' : 'Publish Listing'}</button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
