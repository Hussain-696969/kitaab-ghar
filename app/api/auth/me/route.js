import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = getSession();
  if (!session) return Response.json({ user: null });

  await connectDB();
  const user = await User.findById(session.id).select('name email phone city role').lean();
  if (!user) return Response.json({ user: null });

  return Response.json({ user: { id: user._id, ...user, _id: undefined } });
}
