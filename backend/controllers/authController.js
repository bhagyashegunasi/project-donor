import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { wrap } from '../middleware/error.js';
const token = (u) => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const out = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });
export const register = wrap(async (req, res) => {
  const { name, email, password, phone, role } = req.body;
  const u = await User.create({ name, email, phone, role: role === 'donor' ? 'donor' : 'user', password: await bcrypt.hash(password, 10) });
  res.status(201).json({ token: token(u), user: out(u) });
});
export const login = wrap(async (req, res) => {
  const u = await User.findOne({ email: req.body.email }).select('+password');
  if (!u || !(await bcrypt.compare(req.body.password, u.password))) return res.status(401).json({ message: 'Invalid email or password' });
  res.json({ token: token(u), user: out(u) });
});
export const me = (req, res) => res.json(out(req.user));
