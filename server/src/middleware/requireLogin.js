import { db } from '../db.js';

// Protects a route: the request must send "Authorization: Bearer <token>".
export function requireLogin(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '') ?? '';
  const user = db
    .prepare('SELECT users.id, users.name FROM sessions JOIN users ON users.id = sessions.user_id WHERE token = ?')
    .get(token);

  if (!user) return res.status(401).json({ error: 'Please log in first' });
  req.user = user;
  next();
}
