import mongoose from 'mongoose';
const s = new mongoose.Schema({
  requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  donor: { type: mongoose.Schema.Types.ObjectId, ref: 'Donor' },
  patientName: { type: String, required: true },
  bloodGroup: { type: String, enum: ['A+','A-','B+','B-','AB+','AB-','O+','O-'], required: true },
  hospitalName: { type: String, required: true },
  hospitalAddress: { type: String, required: true },
  units: { type: Number, min: 1, max: 10, required: true },
  contact: { type: String, required: true },
  emergency: { type: Boolean, default: false },
  status: { type: String, enum: ['Pending','Accepted','Completed','Rejected'], default: 'Pending' },
}, { timestamps: true });
export default mongoose.model('BloodRequest', s);
