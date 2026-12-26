import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const fail = (res, status, message) => res.status(status).json({ success: false, message });

// Accept only strings. This blocks query injection such as {"email": {"$ne": null}}.
function readCredentials(body = {}) {
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  return { email, password };
}

const session = (user) => ({
  success: true,
  token: jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: '1d' }),
  email: user.email,
});

export async function register(req, res) {
  const { email, password } = readCredentials(req.body);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(res, 400, 'Enter a valid email');
  if (password.length < 8 || Buffer.byteLength(password) > 72) return fail(res, 400, 'Password must be 8 to 72 characters');
  if (await User.exists({ email })) return fail(res, 409, 'Email already registered');

  const user = await User.create({ email, passwordHash: await bcrypt.hash(password, 12) });
  res.status(201).json(session(user));
}

export async function login(req, res) {
  const { email, password } = readCredentials(req.body);
  const user = await User.findOne({ email }).select('+passwordHash');
  // Same message for both cases, so nobody can discover which emails exist here.
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return fail(res, 401, 'Wrong email or password');
  }
  res.json(session(user));
}
