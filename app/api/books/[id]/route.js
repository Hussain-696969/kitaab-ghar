import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import Book from '@/models/Book';
import { getSession } from '@/lib/auth';

const isId = (id) => mongoose.Types.ObjectId.isValid(id);

// GET /api/books/:id
export async function GET(_req, { params }) {
  if (!isId(params.id)) return Response.json({ error: 'Invalid id' }, { status: 400 });
  await connectDB();
  const book = await Book.findById(params.id).populate('seller', 'name city').lean();
  if (!book) return Response.json({ error: 'Kitaab nahi mili.' }, { status: 404 });
  return Response.json({ book });
}

// PUT /api/books/:id  (owner or admin)
export async function PUT(req, { params }) {
  const session = getSession();
  if (!session) return Response.json({ error: 'Login zaroori hai.' }, { status: 401 });
  if (!isId(params.id)) return Response.json({ error: 'Invalid id' }, { status: 400 });

  await connectDB();
  const book = await Book.findById(params.id);
  if (!book) return Response.json({ error: 'Kitaab nahi mili.' }, { status: 404 });
  if (book.seller.toString() !== session.id && session.role !== 'admin') {
    return Response.json({ error: 'Ye aap ki listing nahi hai.' }, { status: 403 });
  }

  const body = await req.json();
  const allowed = ['title', 'author', 'subject', 'condition', 'price', 'description', 'cover'];
  for (const key of allowed) {
    if (body[key] !== undefined) book[key] = key === 'price' ? Number(body[key]) : body[key];
  }
  // Owner can only toggle between available and sold manually
  if (body.status === 'available' || body.status === 'sold') book.status = body.status;

  try {
    await book.save();
    return Response.json({ book });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 400 });
  }
}

// DELETE /api/books/:id  (owner or admin)
export async function DELETE(_req, { params }) {
  const session = getSession();
  if (!session) return Response.json({ error: 'Login zaroori hai.' }, { status: 401 });
  if (!isId(params.id)) return Response.json({ error: 'Invalid id' }, { status: 400 });

  await connectDB();
  const book = await Book.findById(params.id);
  if (!book) return Response.json({ error: 'Kitaab nahi mili.' }, { status: 404 });
  if (book.seller.toString() !== session.id && session.role !== 'admin') {
    return Response.json({ error: 'Ye aap ki listing nahi hai.' }, { status: 403 });
  }

  await book.deleteOne();
  return Response.json({ ok: true });
}
