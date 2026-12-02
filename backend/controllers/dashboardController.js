import User from '../models/User.js';
import Donor from '../models/Donor.js';
import BloodRequest from '../models/BloodRequest.js';
import Donation from '../models/Donation.js';
import { wrap } from '../middleware/error.js';
export default wrap(async (req, res) => {
  const [donors, requests, donations, pending, completed, byGroup, monthly, recentDonors, recentRequests, users] = await Promise.all([
    Donor.countDocuments(), BloodRequest.countDocuments(), Donation.countDocuments(),
    BloodRequest.countDocuments({ status: 'Pending' }), BloodRequest.countDocuments({ status: 'Completed' }),
    Donor.aggregate([{ $match: { available: true } }, { $group: { _id: '$bloodGroup', count: { $sum: 1 } } }]),
    Donation.aggregate([{ $group: { _id: { $month: '$date' }, donations: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
    Donor.find().sort('-createdAt').limit(5).populate('user', 'name'),
    BloodRequest.find().sort('-createdAt').limit(5), User.countDocuments(),
  ]);
  res.json({ users, donors, requests, donations, pending, completed, byGroup, monthly, recentDonors, recentRequests });
});
