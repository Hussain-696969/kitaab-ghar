'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';

export default function BookDetailPage() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/api/books/${id}`).then((d) => setBook(d.book)).catch((e) => setError(e.message));
    api('/api/auth/me').then((d) => setUser(d.user)).catch(() => {});
  }, [id]);

  async function sendRequest(e) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      await api('/api/requests', { method: 'POST', body: { bookId: id, message } });
      setFeedback({ type: 'success', text: 'Request bhej di gayi hai. Seller ka jawab dashboard par milega.' });
      setMessage('');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  if (error) return <section className="section"><div className="container"><div className="alert error">{error}</div></div></section>;
  if (!book) return <section className="section"><div className="container empty">Loading...</div></section>;

  const isOwner = user && book.seller?._id === user.id;
  const canRequest = user && !isOwner && book.status === 'available';

  return (
    <section className="section" style={{ paddingTop: 40 }}>
      <div className="container">
        <Link href="/books" className="meta">← Wapis catalogue par</Link>

        <div className="grid" style={{ gridTemplateColumns: 'minmax(260px, 380px) 1fr', marginTop: 24, alignItems: 'start' }}>
          <div className="panel">
            <div className="cover" style={{ height: 300, fontSize: '5rem' }}>{book.cover}</div>
          </div>

          <div className="panel">
            <div className="row-between">
              <span className="badge">{book.subject}</span>
              <span className={`badge ${book.status === 'available' ? 'ok' : 'bad'}`}>
                {book.status === 'available' ? 'Available' : book.status === 'reserved' ? 'Reserved' : 'Sold'}
              </span>
            </div>
            <h1 style={{ fontSize: '2.2rem', marginTop: 14 }}>{book.title}</h1>
            <p className="meta" style={{ fontSize: '1rem' }}>by {book.author}</p>

            <div className="row-between" style={{ margin: '18px 0' }}>
              <span className="price" style={{ fontSize: '1.8rem' }}>Rs. {Number(book.price).toLocaleString()}</span>
              <span className="badge neutral">Condition: {book.condition}</span>
            </div>

            <p>{book.description || 'Is listing ke liye koi description nahi di gayi.'}</p>
            <p className="meta">Seller: {book.seller?.name} · {book.seller?.city}</p>

            <hr style={{ border: 'none', borderTop: '1px solid var(--line)', margin: '24px 0' }} />

            {!user && (
              <div className="alert" style={{ background: 'var(--gold-soft)' }}>
                Request bhejne ke liye <Link href="/login" style={{ fontWeight: 700 }}>login</Link> karein.
              </div>
            )}
            {isOwner && <div className="alert" style={{ background: '#eef1f6' }}>Ye aap ki apni listing hai.</div>}
            {feedback && <div className={`alert ${feedback.type}`}>{feedback.text}</div>}

            {canRequest && (
              <form onSubmit={sendRequest}>
                <div className="field">
                  <label>Seller ke liye message (optional)</label>
                  <textarea className="textarea" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Apna introduction ya meeting ka time likhein..." />
                </div>
                <button className="btn btn-gold" disabled={busy}>
                  {busy ? 'Sending...' : 'Send Purchase Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
