import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import Book from '@/models/Book';
import Request from '@/models/Request';
import { getSession } from '@/lib/auth';

// PATCH /api/requests/:id  body: { status }
// Seller: pending -> accepted | rejected ; accepted -> completed
// Buyer:  pending | accepted -> cancelled
export async function PATCH(req, { params }) {
  const session = getSession();
  if (!session) return Response.json({ error: 'Login zaroori hai.' }, { status: 401 });
  if (!mongoose.Types.ObjectId.isValid(params.id)) {
    return Response.json({ error: 'Invalid id' }, { status: 400 });
  }

  await connectDB();
  const { status: next } = await req.json();
  const request = await Request.findById(params.id);
  if (!request) return Response.json({ error: 'Request nahi mili.' }, { status: 404 });

  const isSeller = request.seller.toString() === session.id;
  const isBuyer = request.buyer.toString() === session.id;
  const current = request.status;

  const rules = {
    accepted: { by: 'seller', from: ['pending'] },
    rejected: { by: 'seller', from: ['pending'] },
    completed: { by: 'seller', from: ['accepted'] },
    cancelled: { by: 'buyer', from: ['pending', 'accepted'] },
  };
  const rule = rules[next];
  if (!rule) return Response.json({ error: 'Ghalat status.' }, { status: 400 });

  const allowedUser = rule.by === 'seller' ? isSeller : isBuyer;
  if (!allowedUser && session.role !== 'admin') {
    return Response.json({ error: 'Aap ko ye action ki ijazat nahi.' }, { status: 403 });
  }
  if (!rule.from.includes(current)) {
    return Response.json({ error: `Status "${current}" se "${next}" nahi ho sakta.` }, { status: 409 });
  }

  const book = await Book.findById(request.book);
  request.status = next;
  await request.save();

  if (next === 'accepted' && book) {
    // Reserve the book and reject every other pending request for it
    book.status = 'reserved';
    await book.save();
    await Request.updateMany(
      { book: book._id, status: 'pending', _id: { $ne: request._id } },
      { status: 'rejected' }
    );
  }
  if (next === 'completed' && book) {
    book.status = 'sold';
    await book.save();
  }
  if (next === 'cancelled' && current === 'accepted' && book) {
    book.status = 'available';
    await book.save();
  }

  return Response.json({ request });
}
