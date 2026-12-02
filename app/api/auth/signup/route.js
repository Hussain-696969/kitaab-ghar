import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { signToken, setAuthCookie } from '@/lib/auth';

export async function POST(req) {
  try {
    await connectDB();
    const { name, email, password, phone, city } = await req.json();

    if (!name || !email || !password || !phone || !city) {
      return Response.json({ error: 'Sab fields zaroori hain.' }, { status: 400 });
    }
    if (password.length < 6) {
      return Response.json({ error: 'Password kam az kam 6 characters ka ho.' }, { status: 400 });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return Response.json({ error: 'Ye email pehle se registered hai.' }, { status: 409 });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, phone, city });

    setAuthCookie(signToken(user));
    return Response.json({ user: { id: user._id, name: user.name, role: user.role } }, { status: 201 });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
