import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import fail from '../utils/fail.js';
export async function protect(req, res, next) {
  let id;
  try { ({ id } = jwt.verify(req.cookies.token, process.env.JWT_SECRET)); } catch { fail(401, 'Please log in'); }
  req.user = await User.findById(id) || fail(401, 'Please log in');
  next();
}
export const admin = (req, res, next) => (req.user.role === 'admin' ? next() : fail(403, 'Admins only'));
