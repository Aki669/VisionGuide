import { Router } from 'express';
import { db } from '../db.js';
import { requireLogin } from '../middleware/requireLogin.js';

export const hazardsRouter = Router();

hazardsRouter.get('/', (req, res) => {
  res.json(
    db
      .prepare(
        `SELECT hazards.*, users.name AS author
         FROM hazards LEFT JOIN users ON users.id = hazards.user_id ORDER BY hazards.id DESC`
      )
      .all()
  );
});

hazardsRouter.post('/', requireLogin, (req, res) => {
  const description = String(req.body?.description ?? '').trim();
  const { lat, lng } = req.body ?? {};
  if (!description || description.length > 300) {
    return res.status(400).json({ error: 'Describe the hazard in up to 300 characters' });
  }
  if (!(Math.abs(lat) <= 90 && Math.abs(lng) <= 180) || typeof lat !== 'number' || typeof lng !== 'number') {
    return res.status(400).json({ error: 'Choose where the hazard is' });
  }
  db.prepare('INSERT INTO hazards (user_id, description, lat, lng) VALUES (?, ?, ?, ?)').run(
    req.user.id, description, lat, lng
  );
  res.status(201).json({ message: 'Hazard reported' });
});

// You can only remove a hazard that you reported yourself.
hazardsRouter.delete('/:id', requireLogin, (req, res) => {
  const result = db.prepare('DELETE FROM hazards WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Hazard not found, or it is not yours' });
  res.status(204).end();
});
