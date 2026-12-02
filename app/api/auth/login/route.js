import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { signToken, setAuthCookie } from '@/lib/auth';

export async function POST(req) {
  try {
    await connectDB();
    const { email, password } = await req.json();

    const user = await User.findOne({ email: (email || '').toLowerCase() });
    if (!user || !(await bcrypt.compare(password || '', user.password))) {
      return Response.json({ error: 'Email ya password ghalat hai.' }, { status: 401 });
    }

    setAuthCookie(signToken(user));
    return Response.json({ user: { id: user._id, name: user.name, role: user.role } });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
