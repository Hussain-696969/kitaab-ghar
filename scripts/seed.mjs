import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { readFileSync } from 'node:fs';

const data = JSON.parse(readFileSync(new URL('../db/kitaabghar-seed.json', import.meta.url), 'utf8'));
const toId = (v) => new mongoose.Types.ObjectId(v);

await mongoose.connect(process.env.MONGODB_URI, { dbName: 'kitaabghar' });
const db = mongoose.connection.db;

await db.collection('users').deleteMany({});
await db.collection('books').deleteMany({});
await db.collection('requests').deleteMany({});

const users = [];
for (const u of data.users) {
  users.push({
    _id: toId(u._id),
    name: u.name,
    email: u.email,
    password: await bcrypt.hash(u.password, 10),
    phone: u.phone,
    city: u.city,
    role: u.role,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
}
await db.collection('users').insertMany(users);

await db.collection('books').insertMany(
  data.books.map((b) => ({
    ...b,
    _id: toId(b._id),
    seller: toId(b.seller),
    createdAt: new Date(),
    updatedAt: new Date(),
  }))
);

console.log(`Seeded ${users.length} users and ${data.books.length} books.`);
await mongoose.disconnect();
