import { connectDB } from '@/lib/db';
import Book, { SUBJECTS, CONDITIONS } from '@/models/Book';
import { getSession } from '@/lib/auth';

// GET /api/books?q=&subject=&condition=&sort=
export async function GET(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q')?.trim();
    const subject = searchParams.get('subject');
    const condition = searchParams.get('condition');
    const sort = searchParams.get('sort') || 'newest';

    const mine = searchParams.get('mine') === '1';
    const session = mine ? getSession() : null;
    if (mine && !session) {
      return Response.json({ error: 'Login zaroori hai.' }, { status: 401 });
    }

    // Public catalogue shows only available books; "mine" shows all statuses of the owner
    const filter = mine ? { seller: session.id } : { status: 'available' };
    if (q) {
      const safe = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [{ title: new RegExp(safe, 'i') }, { author: new RegExp(safe, 'i') }];
    }
    if (subject && SUBJECTS.includes(subject)) filter.subject = subject;
    if (condition && CONDITIONS.includes(condition)) filter.condition = condition;

    const sortMap = {
      newest: { createdAt: -1 },
      priceLow: { price: 1 },
      priceHigh: { price: -1 },
    };

    const books = await Book.find(filter)
      .sort(sortMap[sort] || sortMap.newest)
      .populate('seller', 'name city')
      .lean();

    return Response.json({ books });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

// POST /api/books  (create a listing)
export async function POST(req) {
  const session = getSession();
  if (!session) return Response.json({ error: 'Pehle login karein.' }, { status: 401 });

  try {
    await connectDB();
    const body = await req.json();
    const { title, author, subject, condition, price, description, cover } = body;

    if (!title || !author || !subject || !condition || price === undefined) {
      return Response.json({ error: 'Title, author, subject, condition aur price zaroori hain.' }, { status: 400 });
    }

    const book = await Book.create({
      title,
      author,
      subject,
      condition,
      price: Number(price),
      description: description || '',
      cover: cover || '📘',
      seller: session.id,
    });

    return Response.json({ book }, { status: 201 });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 400 });
  }
}
