'use client';

import { useEffect, useState } from 'react';
import BookCard from '@/components/BookCard';
import { api } from '@/lib/api';

const SUBJECTS = ['Computer Science', 'Engineering', 'Medical', 'Commerce', 'Literature', 'Islamic Studies', 'General'];
const CONDITIONS = ['New', 'Like New', 'Good', 'Fair'];

export default function BooksPage() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [subject, setSubject] = useState('');
  const [condition, setCondition] = useState('');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    const params = new URLSearchParams({ sort });
    if (q) params.set('q', q);
    if (subject) params.set('subject', subject);
    if (condition) params.set('condition', condition);

    const timer = setTimeout(() => {
      setLoading(true);
      api(`/api/books?${params.toString()}`)
        .then((d) => { setBooks(d.books); setError(''); })
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    }, 250);

    return () => clearTimeout(timer);
  }, [q, subject, condition, sort]);

  return (
    <section className="section" style={{ paddingTop: 40 }}>
      <div className="container">
        <span className="eyebrow">Catalogue</span>
        <h1 style={{ fontSize: '2.4rem', marginTop: 6 }}>Kitaabein Dhoondein</h1>

        <div className="toolbar">
          <input className="input" placeholder="Title ya author se search karein..." value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="select" value={subject} onChange={(e) => setSubject(e.target.value)}>
            <option value="">All Subjects</option>
            {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select className="select" value={condition} onChange={(e) => setCondition(e.target.value)}>
            <option value="">Any Condition</option>
            {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select className="select" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Newest</option>
            <option value="priceLow">Price: Low to High</option>
            <option value="priceHigh">Price: High to Low</option>
          </select>
        </div>

        {error && <div className="alert error">{error}</div>}
        {loading ? (
          <div className="empty">Loading...</div>
        ) : books.length === 0 ? (
          <div className="empty">Is filter ke saath koi kitaab nahi mili.</div>
        ) : (
          <div className="grid">
            {books.map((b) => <BookCard key={b._id} book={b} />)}
          </div>
        )}
      </div>
    </section>
  );
}
