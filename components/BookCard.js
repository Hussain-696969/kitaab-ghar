import Link from 'next/link';

export default function BookCard({ book }) {
  return (
    <Link href={`/books/${book._id}`} className="card">
      <div className="cover">{book.cover || '📘'}</div>
      <div className="row-between" style={{ marginBottom: 8 }}>
        <span className="badge">{book.subject}</span>
        <span className="badge neutral">{book.condition}</span>
      </div>
      <h3>{book.title}</h3>
      <p className="meta" style={{ margin: '0 0 12px' }}>by {book.author}</p>
      <div className="row-between" style={{ marginTop: 'auto' }}>
        <span className="price">Rs. {Number(book.price).toLocaleString()}</span>
        <span className="meta">{book.seller?.city || ''}</span>
      </div>
    </Link>
  );
}
