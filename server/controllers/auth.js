import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import fail from '../utils/fail.js';
const cookie = () => {
  const prod = process.env.NODE_ENV === 'production';
  return { httpOnly: true, secure: prod, sameSite: prod ? 'none' : 'lax' };
};
const send = (res, user, status = 200) => {
  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  const { password, ...safe } = user.toObject();
  res.cookie('token', token, { ...cookie(), maxAge: 7 * 864e5 }).status(status).json(safe);
};
export async function register(req, res) {
  const { name, email, password } = req.body;
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || String(password || '').length < 8)
    fail(400, 'Name, valid email and 8+ character password required');
  send(res, await User.create({ name, email, password: await bcrypt.hash(String(password), 12) }), 201);
}
export async function login(req, res) {
  const user = await User.findOne({ email: String(req.body.email).toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(String(req.body.password), user.password))) fail(401, 'Invalid email or password');
  send(res, user);
}
export const logout = (req, res) => res.clearCookie('token', cookie()).json({ ok: true });
export const me = (req, res) => res.json(req.user);
export async function updateMe(req, res) {
  for (const k of ['name', 'phone', 'address']) if (req.body[k] !== undefined) req.user[k] = req.body[k];
  res.json(await req.user.save());
}
