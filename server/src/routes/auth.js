import { Router } from 'express';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { db } from '../db.js';

export const authRouter = Router();

// We never store the password itself, only a salted hash of it.
function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  return `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
}

function passwordMatches(password, stored) {
  const [salt] = stored.split(':');
  return timingSafeEqual(Buffer.from(hashPassword(password, salt)), Buffer.from(stored));
}

function startSession(user) {
  const token = randomBytes(32).toString('hex');
  db.prepare('INSERT INTO sessions (token, user_id) VALUES (?, ?)').run(token, user.id);
  return { token, user: { id: user.id, name: user.name } };
}

authRouter.post('/register', (req, res) => {
  const name = String(req.body?.name ?? '').trim();
  const password = String(req.body?.password ?? '');
  if (!name || password.length < 8) {
    return res.status(400).json({ error: 'Enter a name and a password with at least 8 characters' });
  }
  if (db.prepare('SELECT id FROM users WHERE name = ?').get(name)) {
    return res.status(409).json({ error: 'That name is already taken' });
  }
  const result = db.prepare('INSERT INTO users (name, password_hash) VALUES (?, ?)').run(name, hashPassword(password));
  res.status(201).json(startSession({ id: result.lastInsertRowid, name }));
});

authRouter.post('/login', (req, res) => {
  const name = String(req.body?.name ?? '').trim();
  const password = String(req.body?.password ?? '');
  const user = db.prepare('SELECT * FROM users WHERE name = ?').get(name);
  if (!user || !passwordMatches(password, user.password_hash)) {
    return res.status(401).json({ error: 'Wrong name or password' });
  }
  res.json(startSession(user));
});

authRouter.post('/logout', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '') ?? '';
  db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
  res.status(204).end();
});
