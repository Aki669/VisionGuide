import { Router } from 'express';
import { db } from '../db.js';
import { requireLogin } from '../middleware/requireLogin.js';

export const stopsRouter = Router();

stopsRouter.get('/', (req, res) => {
  res.json(db.prepare('SELECT * FROM stops ORDER BY name').all());
});

// Logged-in users can add or fix the description of a stop.
stopsRouter.put('/:id', requireLogin, (req, res) => {
  const description = String(req.body?.description ?? '').trim();
  if (!description || description.length > 300) {
    return res.status(400).json({ error: 'Write a description of up to 300 characters' });
  }
  const result = db.prepare('UPDATE stops SET description = ? WHERE id = ?').run(description, req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Stop not found' });
  res.json({ message: 'Description saved' });
});
