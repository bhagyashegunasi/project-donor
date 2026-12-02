import mongoose from 'mongoose';
const s = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, select: false },
  phone: String,
  role: { type: String, enum: ['admin', 'donor', 'user'], default: 'user' },
}, { timestamps: true });
export default mongoose.model('User', s);
