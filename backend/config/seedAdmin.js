import 'dotenv/config';
import bcrypt from 'bcryptjs';
import connect from './db.js';
import User from '../models/User.js';
await connect();
const { ADMIN_EMAIL: email, ADMIN_PASSWORD: pw } = process.env;
if (!(await User.findOne({ email }))) await User.create({ name: 'Admin', email, password: await bcrypt.hash(pw, 10), role: 'admin' });
console.log('Admin ready:', email); process.exit();
