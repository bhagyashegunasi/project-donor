import Notification from '../models/Notification.js';
import { wrap } from '../middleware/error.js';
export const mine = wrap(async (req, res) => res.json(await Notification.find({ user: req.user._id }).sort('-createdAt').limit(50)));
export const read = wrap(async (req, res) => { await Notification.updateMany({ user: req.user._id }, { read: true }); res.json({ ok: true }); });
export const unread = wrap(async (req, res) => res.json({ count: await Notification.countDocuments({ user: req.user._id, read: false }) }));
