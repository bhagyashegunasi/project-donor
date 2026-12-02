import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Donor from '../models/Donor.js';
import { wrap } from '../middleware/error.js';
export const list = wrap(async (req, res) => res.json(await User.find().sort('-createdAt')));
export const remove = wrap(async (req, res) => {
  if (req.params.id === String(req.user._id)) return res.status(400).json({ message: "You can't delete your own account" });
  await Donor.deleteOne({ user: req.params.id }); await User.findByIdAndDelete(req.params.id); res.json({ ok: true });
});
export const updateMe = wrap(async (req, res) => {
  req.user.name = req.body.name; req.user.phone = req.body.phone; await req.user.save();
  res.json({ id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role });
});
export const changePassword = wrap(async (req, res) => {
  const u = await User.findById(req.user._id).select('+password');
  if (!(await bcrypt.compare(req.body.currentPassword || '', u.password))) return res.status(400).json({ message: 'Current password is incorrect' });
  u.password = await bcrypt.hash(req.body.newPassword, 10); await u.save(); res.json({ ok: true });
});
