import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { seed, seedLines, seedPlaces, seedReviews } from './seed.js';

const file = process.env.DB_FILE ?? fileURLToPath(new URL('../data.db', import.meta.url));
export const db = new DatabaseSync(file);

db.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id)
  );
  CREATE TABLE IF NOT EXISTS places (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    wheelchair TEXT NOT NULL,
    lat REAL NOT NULL,
    lng REAL NOT NULL
  );
  -- user_id is empty for the sample reviews and hazards that we add ourselves
  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY,
    place_id INTEGER NOT NULL REFERENCES places(id),
    user_id INTEGER REFERENCES users(id),
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    easy_entrance INTEGER NOT NULL,
    helpful_staff INTEGER NOT NULL,
    easy_inside INTEGER NOT NULL,
    comment TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS stops (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    lat REAL NOT NULL,
    lng REAL NOT NULL,
    lines TEXT NOT NULL,
    description TEXT NOT NULL
  );
  -- Each line is saved once for each direction, with its stops in order
  CREATE TABLE IF NOT EXISTS lines (
    id INTEGER PRIMARY KEY,
    type TEXT NOT NULL,
    number TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS line_stops (
    line_id INTEGER NOT NULL REFERENCES lines(id),
    position INTEGER NOT NULL,
    name TEXT NOT NULL,
    lat REAL NOT NULL,
    lng REAL NOT NULL,
    PRIMARY KEY (line_id, position)
  );
  CREATE TABLE IF NOT EXISTS hazards (
    id INTEGER PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    description TEXT NOT NULL,
    lat REAL NOT NULL,
    lng REAL NOT NULL
  );
`);

seedPlaces(db);
seedReviews(db);
seed(db);
seedLines(db);
