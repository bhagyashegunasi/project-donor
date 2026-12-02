import Donor from '../models/Donor.js';
import { wrap } from '../middleware/error.js';
export const saveProfile = wrap(async (req, res) => {
  const { bloodGroup, city, available, lat, lng, lastDonation } = req.body;
  const d = await Donor.findOneAndUpdate({ user: req.user._id },
    { bloodGroup, city, available, lastDonation, location: { type: 'Point', coordinates: [+lng, +lat] } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true });
  res.json(d);
});
export const myProfile = wrap(async (req, res) => res.json(await Donor.findOne({ user: req.user._id })));
// Contact details are never exposed here (protected contact option).
export const nearby = wrap(async (req, res) => {
  const { lat, lng, radius = 10, group } = req.query;
  const cutoff = new Date(Date.now() - 90 * 864e5); // donors must wait 90 days between donations
  const q = { available: true, $or: [{ lastDonation: null }, { lastDonation: { $lt: cutoff } }] };
  if (group && group !== 'All') q.bloodGroup = group;
  const donors = await Donor.find({ ...q, location: { $nearSphere: { $geometry: { type: 'Point', coordinates: [+lng, +lat] }, $maxDistance: +radius * 1000 } } })
    .populate('user', 'name').limit(100);
  res.json(donors.map(d => ({ id: d._id, name: d.user.name, bloodGroup: d.bloodGroup, city: d.city, lat: d.location.coordinates[1], lng: d.location.coordinates[0] })));
});
export const list = wrap(async (req, res) => {
  const q = req.query.group ? { bloodGroup: req.query.group } : {};
  res.json(await Donor.find(q).populate('user', 'name email phone').sort('-createdAt'));
});
