import Link from 'next/link';
import { connectDB } from '@/lib/db';
import Book from '@/models/Book';
import BookCard from '@/components/BookCard';

export const dynamic = 'force-dynamic';

async function getFeatured() {
  try {
    await connectDB();
    const books = await Book.find({ status: 'available' })
      .sort({ createdAt: -1 })
      .limit(6)
      .populate('seller', 'name city')
      .lean();
    return JSON.parse(JSON.stringify(books));
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const featured = await getFeatured();

  return (
    <>
      <section className="hero">
        <div className="container">
          <span className="eyebrow">Students ka Bharosemand Marketplace</span>
          <h1 style={{ marginTop: 14 }}>Purani kitaabein, naye raaste. Sahi daam par.</h1>
          <p>
            Kitaab Ghar par students apni purani textbooks bech sakte hain, exchange kar sakte hain
            ya kam daam par kharid sakte hain. Har listing ek student ki taraf se di jati hai.
          </p>
          <div className="hero-actions">
            <Link href="/books" className="btn btn-gold">Browse Books</Link>
            <Link href="/signup" className="btn btn-ghost" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.35)' }}>
              Sell Your Books
            </Link>
          </div>
          <div className="hero-stats">
            <div><strong>10+</strong><span>Subjects</span></div>
            <div><strong>Direct</strong><span>Student to Student</span></div>
            <div><strong>Fair</strong><span>Transparent Pricing</span></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="row-between" style={{ marginBottom: 24 }}>
            <div>
              <span className="eyebrow">Latest Arrivals</span>
              <h2 style={{ fontSize: '2rem', marginTop: 6 }}>Naye Listings</h2>
            </div>
            <Link href="/books" className="btn btn-ghost btn-sm">View All</Link>
          </div>
          {featured.length === 0 ? (
            <div className="empty">Abhi koi listing nahi hai. Pehle seed data load karein.</div>
          ) : (
            <div className="grid">
              {featured.map((b) => <BookCard key={b._id} book={b} />)}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
