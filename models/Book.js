import mongoose from 'mongoose';

export const SUBJECTS = [
  'Computer Science',
  'Engineering',
  'Medical',
  'Commerce',
  'Literature',
  'Islamic Studies',
  'General',
];
export const CONDITIONS = ['New', 'Like New', 'Good', 'Fair'];

const BookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    subject: { type: String, enum: SUBJECTS, required: true },
    condition: { type: String, enum: CONDITIONS, required: true },
    price: { type: Number, required: true, min: 0 },
    description: { type: String, default: '', maxlength: 500 },
    cover: { type: String, default: '📘' },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['available', 'reserved', 'sold'], default: 'available' },
  },
  { timestamps: true }
);

BookSchema.index({ title: 'text', author: 'text' });

export default mongoose.models.Book || mongoose.model('Book', BookSchema);
