'use client';

import Link from 'next/link';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

const STATUS_BADGE = {
  pending: 'badge',
  accepted: 'badge ok',
  completed: 'badge ok',
  rejected: 'badge bad',
  cancelled: 'badge bad',
};

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(undefined);
  const [tab, setTab] = useState('listings');
  const [books, setBooks] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [notice, setNotice] = useState(null);

  const loadAll = useCallback(async () => {
    const [b, inc, out] = await Promise.all([
      api('/api/books?mine=1'),
      api('/api/requests?view=incoming'),
      api('/api/requests?view=outgoing'),
    ]);
    setBooks(b.books);
    setIncoming(inc.requests);
    setOutgoing(out.requests);
  }, []);

  useEffect(() => {
    api('/api/auth/me').then((d) => {
      if (!d.user) return router.replace('/login');
      setUser(d.user);
      loadAll().catch((e) => setNotice({ type: 'error', text: e.message }));
    });
  }, [router, loadAll]);

  async function run(fn, successText) {
    setNotice(null);
    try {
      await fn();
      setNotice({ type: 'success', text: successText });
      await loadAll();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  }

  const myBooks = books;
  const updateBook = (id, status) => run(() => api(`/api/books/${id}`, { method: 'PUT', body: { status } }), 'Listing update ho gayi.');
  const deleteBook = (id) => {
    if (!confirm('Kya aap ye listing delete karna chahte hain?')) return;
    run(() => api(`/api/books/${id}`, { method: 'DELETE' }), 'Listing delete ho gayi.');
  };
  const setRequestStatus = (id, status, text) => run(() => api(`/api/requests/${id}`, { method: 'PATCH', body: { status } }), text);

  if (!user) return <section className="section"><div className="container empty">Loading...</div></section>;

  return (
    <section className="section" style={{ paddingTop: 40 }}>
      <div className="container">
        <div className="row-between">
          <div>
            <span className="eyebrow">Dashboard</span>
            <h1 style={{ fontSize: '2.2rem', marginTop: 6 }}>Salam, {user.name}</h1>
          </div>
          <Link href="/books/new" className="btn btn-gold">+ New Listing</Link>
        </div>

        {notice && <div className={`alert ${notice.type}`} style={{ marginTop: 18 }}>{notice.text}</div>}

        <div className="tabs" style={{ marginTop: 24 }}>
          <button className={`tab ${tab === 'listings' ? 'active' : ''}`} onClick={() => setTab('listings')}>My Listings ({myBooks.length})</button>
          <button className={`tab ${tab === 'incoming' ? 'active' : ''}`} onClick={() => setTab('incoming')}>Incoming Requests ({incoming.length})</button>
          <button className={`tab ${tab === 'outgoing' ? 'active' : ''}`} onClick={() => setTab('outgoing')}>My Requests ({outgoing.length})</button>
        </div>

        <div className="panel">
          {tab === 'listings' && (
            myBooks.length === 0 ? <div className="empty">Aap ne abhi koi kitaab list nahi ki.</div> : (
              <table className="table">
                <thead><tr><th>Book</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {myBooks.map((b) => (
                    <tr key={b._id}>
                      <td><strong>{b.title}</strong><div className="meta">{b.author}</div></td>
                      <td>Rs. {Number(b.price).toLocaleString()}</td>
                      <td><span className={`badge ${b.status === 'available' ? 'ok' : 'neutral'}`}>{b.status}</span></td>
                      <td>
                        <div className="actions">
                          {b.status === 'available' && <button className="btn btn-ghost btn-sm" onClick={() => updateBook(b._id, 'sold')}>Mark Sold</button>}
                          {b.status === 'sold' && <button className="btn btn-ghost btn-sm" onClick={() => updateBook(b._id, 'available')}>Re-list</button>}
                          <button className="btn btn-danger btn-sm" onClick={() => deleteBook(b._id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}

          {tab === 'incoming' && (
            incoming.length === 0 ? <div className="empty">Abhi koi request nahi aayi.</div> : (
              <table className="table">
                <thead><tr><th>Book</th><th>Buyer</th><th>Message</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {incoming.map((r) => (
                    <tr key={r._id}>
                      <td>{r.book?.title}</td>
                      <td>
                        {r.buyer?.name}
                        {r.buyer?.phone && <div className="meta">📞 {r.buyer.phone}</div>}
                      </td>
                      <td className="meta">{r.message || '—'}</td>
                      <td><span className={STATUS_BADGE[r.status]}>{r.status}</span></td>
                      <td>
                        <div className="actions">
                          {r.status === 'pending' && (
                            <>
                              <button className="btn btn-gold btn-sm" onClick={() => setRequestStatus(r._id, 'accepted', 'Request accept ho gayi.')}>Accept</button>
                              <button className="btn btn-danger btn-sm" onClick={() => setRequestStatus(r._id, 'rejected', 'Request reject ho gayi.')}>Reject</button>
                            </>
                          )}
                          {r.status === 'accepted' && (
                            <button className="btn btn-navy btn-sm" onClick={() => setRequestStatus(r._id, 'completed', 'Sale complete ho gayi.')}>Mark Completed</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}

          {tab === 'outgoing' && (
            outgoing.length === 0 ? <div className="empty">Aap ne abhi koi request nahi bheji.</div> : (
              <table className="table">
                <thead><tr><th>Book</th><th>Seller</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {outgoing.map((r) => (
                    <tr key={r._id}>
                      <td>{r.book?.title}</td>
                      <td>
                        {r.seller?.name}
                        {r.seller?.phone && <div className="meta">📞 {r.seller.phone}</div>}
                      </td>
                      <td><span className={STATUS_BADGE[r.status]}>{r.status}</span></td>
                      <td>
                        {['pending', 'accepted'].includes(r.status) && (
                          <button className="btn btn-danger btn-sm" onClick={() => setRequestStatus(r._id, 'cancelled', 'Request cancel ho gayi.')}>Cancel</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}
        </div>
      </div>
    </section>
  );
}
