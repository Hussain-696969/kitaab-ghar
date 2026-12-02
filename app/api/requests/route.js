import { connectDB } from '@/lib/db';
import Book from '@/models/Book';
import Request from '@/models/Request';
import { getSession } from '@/lib/auth';

// GET /api/requests?view=incoming|outgoing
export async function GET(req) {
  const session = getSession();
  if (!session) return Response.json({ error: 'Login zaroori hai.' }, { status: 401 });

  await connectDB();
  const view = new URL(req.url).searchParams.get('view') || 'outgoing';
  const filter = view === 'incoming' ? { seller: session.id } : { buyer: session.id };

  const requests = await Request.find(filter)
    .sort({ createdAt: -1 })
    .populate('book', 'title author price status')
    .populate('buyer', 'name phone city')
    .populate('seller', 'name phone city')
    .lean();

  // Phone numbers are shared only after a request is accepted
  const safe = requests.map((r) => {
    const showContact = ['accepted', 'completed'].includes(r.status);
    if (!showContact) {
      if (r.buyer) r.buyer.phone = undefined;
      if (r.seller) r.seller.phone = undefined;
    }
    return r;
  });

  return Response.json({ requests: safe });
}

// POST /api/requests  (buyer asks for a book)
export async function POST(req) {
  const session = getSession();
  if (!session) return Response.json({ error: 'Pehle login karein.' }, { status: 401 });

  await connectDB();
  const { bookId, message } = await req.json();

  const book = await Book.findById(bookId);
  if (!book) return Response.json({ error: 'Kitaab nahi mili.' }, { status: 404 });
  if (book.status !== 'available') {
    return Response.json({ error: 'Ye kitaab ab available nahi hai.' }, { status: 409 });
  }
  if (book.seller.toString() === session.id) {
    return Response.json({ error: 'Aap apni hi kitaab request nahi kar sakte.' }, { status: 400 });
  }

  const duplicate = await Request.findOne({
    book: book._id,
    buyer: session.id,
    status: 'pending',
  });
  if (duplicate) {
    return Response.json({ error: 'Aap ki request pehle se pending hai.' }, { status: 409 });
  }

  const request = await Request.create({
    book: book._id,
    buyer: session.id,
    seller: book.seller,
    message: message || '',
  });

  return Response.json({ request }, { status: 201 });
}
