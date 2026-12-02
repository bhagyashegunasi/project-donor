import mongoose from 'mongoose';
const s = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  bloodGroup: { type: String, enum: ['A+','A-','B+','B-','AB+','AB-','O+','O-'], required: true },
  city: { type: String, required: true },
  available: { type: Boolean, default: true },
  lastDonation: Date,
  location: { type: { type: String, enum: ['Point'], default: 'Point' }, coordinates: { type: [Number], required: true } },
}, { timestamps: true });
s.index({ location: '2dsphere' });
export default mongoose.model('Donor', s);
