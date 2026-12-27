import { Router } from 'express';
import { db } from '../db.js';
import { requireLogin } from '../middleware/requireLogin.js';

export const placesRouter = Router();

// Each place comes with its average rating and number of reviews.
const SELECT_PLACES = `
  SELECT places.*, ROUND(AVG(reviews.rating), 1) AS rating, COUNT(reviews.id) AS review_count
  FROM places LEFT JOIN reviews ON reviews.place_id = places.id
`;

// Best rating first. Places without reviews come last.
placesRouter.get('/', (req, res) => {
  res.json(
    db.prepare(`${SELECT_PLACES} GROUP BY places.id ORDER BY rating DESC, review_count DESC, places.name`).all()
  );
});

placesRouter.get('/:id', (req, res) => {
  const place = db.prepare(`${SELECT_PLACES} WHERE places.id = ? GROUP BY places.id`).get(req.params.id);
  if (!place) return res.status(404).json({ error: 'Place not found' });

  const reviews = db
    .prepare(
      `SELECT reviews.*, users.name AS author
       FROM reviews LEFT JOIN users ON users.id = reviews.user_id
       WHERE place_id = ? ORDER BY reviews.id DESC`
    )
    .all(req.params.id);
  res.json({ ...place, reviews });
});

placesRouter.post('/:id/reviews', requireLogin, (req, res) => {
  const { rating, easy_entrance, helpful_staff, easy_inside } = req.body ?? {};
  const comment = String(req.body?.comment ?? '').trim();

  if (!db.prepare('SELECT id FROM places WHERE id = ?').get(req.params.id)) {
    return res.status(404).json({ error: 'Place not found' });
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Choose a rating from 1 to 5' });
  }
  if (![easy_entrance, helpful_staff, easy_inside].every((answer) => typeof answer === 'boolean')) {
    return res.status(400).json({ error: 'Answer all three questions with yes or no' });
  }
  if (comment.length > 500) return res.status(400).json({ error: 'Keep the comment under 500 characters' });

  // SQLite has no true/false type, so we save 1 or 0.
  db.prepare(
    `INSERT INTO reviews (place_id, user_id, rating, easy_entrance, helpful_staff, easy_inside, comment)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(req.params.id, req.user.id, rating, easy_entrance ? 1 : 0, helpful_staff ? 1 : 0, easy_inside ? 1 : 0, comment);
  res.status(201).json({ message: 'Review saved' });
});
