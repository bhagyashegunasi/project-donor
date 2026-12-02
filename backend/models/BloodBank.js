import mongoose from 'mongoose';
export default mongoose.model('BloodBank', new mongoose.Schema({
  name: { type: String, required: true }, city: String, address: String, phone: String,
  stock: { type: Map, of: Number, default: {} },
}, { timestamps: true }));
