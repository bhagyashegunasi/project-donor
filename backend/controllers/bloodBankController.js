import BloodBank from '../models/BloodBank.js';
import { wrap } from '../middleware/error.js';
const G = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
export const list = wrap(async (req, res) => res.json(await BloodBank.find().sort('name').lean()));
export const create = wrap(async (req, res) => {
  const { name, city, address, phone, stock = {} } = req.body;
  res.status(201).json(await BloodBank.create({ name, city, address, phone, stock: Object.fromEntries(G.map(g => [g, Math.max(0, parseInt(stock[g]) || 0)])) }));
});
export const remove = wrap(async (req, res) => { await BloodBank.findByIdAndDelete(req.params.id); res.json({ ok: true }); });
export const update = wrap(async (req, res) => {
  const { name, city, address, phone, stock = {} } = req.body;
  const b = await BloodBank.findByIdAndUpdate(req.params.id, { name, city, address, phone, stock: Object.fromEntries(G.map(g => [g, Math.max(0, parseInt(stock[g]) || 0)])) }, { new: true, runValidators: true });
  if (!b) return res.status(404).json({ message: 'Blood bank not found' });
  res.json(b);
});
