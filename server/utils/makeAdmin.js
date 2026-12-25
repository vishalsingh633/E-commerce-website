import mongoose from 'mongoose';
import connect from '../config/db.js';
import { User } from '../models/index.js';
await connect();
const r = await User.updateOne({ email: process.argv[2]?.toLowerCase() }, { role: 'admin' });
console.log(r.matchedCount ? 'Admin granted' : 'Register that email first');
await mongoose.disconnect();
