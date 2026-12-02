import mongoose from 'mongoose';
const r = (ref) => ({ type: mongoose.Schema.Types.ObjectId, ref });
export default mongoose.model('Donation', new mongoose.Schema({
  donor: { ...r('Donor'), required: true }, request: r('BloodRequest'), units: { type: Number, default: 1 }, date: { type: Date, default: Date.now },
}, { timestamps: true }));
