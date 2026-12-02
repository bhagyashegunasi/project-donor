import BloodRequest from '../models/BloodRequest.js';
import Donor from '../models/Donor.js';
import Donation from '../models/Donation.js';
import Notification from '../models/Notification.js';
import { wrap } from '../middleware/error.js';
export const create = wrap(async (req, res) => {
  const r = await BloodRequest.create({ ...req.body, requester: req.user._id, status: 'Pending' });
  if (r.donor) { const d = await Donor.findById(r.donor); if (d) await Notification.create({ user: d.user, message: `New ${r.bloodGroup} blood request at ${r.hospitalName}` }); }
  res.status(201).json(r);
});
export const list = wrap(async (req, res) => {
  let q = {};
  if (req.user.role === 'user') q = { requester: req.user._id };
  if (req.user.role === 'donor') { const d = await Donor.findOne({ user: req.user._id }); if (!d) return res.json([]); q = { $or: [{ donor: d._id }, { status: 'Pending', bloodGroup: d.bloodGroup, donor: null }] }; }
  res.json(await BloodRequest.find(q).sort({ emergency: -1, createdAt: -1 }).populate('requester', 'name'));
});
export const respond = wrap(async (req, res) => {
  const r = await BloodRequest.findById(req.params.id);
  if (!r || r.status !== 'Pending') return res.status(400).json({ message: 'Request not available' });
  const d = await Donor.findOne({ user: req.user._id });
  if (!d) return res.status(400).json({ message: 'Create your donor profile first' });
  r.status = req.body.action === 'accept' ? 'Accepted' : 'Rejected'; r.donor = d._id; await r.save();
  await Notification.create({ user: r.requester, message: `Your request for ${r.bloodGroup} was ${r.status.toLowerCase()}` });
  res.json(r);
});
export const complete = wrap(async (req, res) => {
  const r = await BloodRequest.findById(req.params.id);
  if (!r || r.status !== 'Accepted') return res.status(400).json({ message: 'Only accepted requests can be completed' });
  r.status = 'Completed'; await r.save();
  await Donation.create({ donor: r.donor, request: r._id, units: r.units });
  await Donor.findByIdAndUpdate(r.donor, { lastDonation: new Date() });
  res.json(r);
});
export const donations = wrap(async (req, res) => {
  const d = req.user.role === 'donor' ? await Donor.findOne({ user: req.user._id }) : null;
  res.json(await Donation.find(d ? { donor: d._id } : {}).sort('-date').populate({ path: 'donor', populate: { path: 'user', select: 'name' } }));
});
// Protected contact: shared only after a donor accepts, and only with the two parties (or admin).
export const contact = wrap(async (req, res) => {
  const r = await BloodRequest.findById(req.params.id).populate('requester', 'name phone').populate({ path: 'donor', populate: { path: 'user', select: 'name phone' } });
  if (!r || !['Accepted', 'Completed'].includes(r.status) || !r.donor) return res.status(403).json({ message: 'Contact is shared only after a donor accepts' });
  const isDonor = String(r.donor.user._id) === String(req.user._id), isReq = String(r.requester._id) === String(req.user._id);
  if (!isDonor && !isReq && req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied' });
  res.json(isDonor ? { role: 'Patient', name: r.requester.name, phone: r.contact || r.requester.phone || 'Not provided' } : { role: 'Donor', name: r.donor.user.name, phone: r.donor.user.phone || 'Not provided' });
});
