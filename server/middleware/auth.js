// Protects routes: reads "Authorization: Bearer <token>" and sets req.userId.
import jwt from 'jsonwebtoken';

export default function auth(req, res, next) {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) {
    return res.status(401).json({ success: false, message: 'Please log in' });
  }
  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }).sub;
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Session expired, please log in again' });
  }
}
