import Database from 'better-sqlite3';

export type DB = Database.Database;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS events (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  code            TEXT NOT NULL UNIQUE,
  name            TEXT NOT NULL,
  venue           TEXT NOT NULL,
  category        TEXT NOT NULL CHECK (category IN ('concert', 'conference', 'sports', 'theatre')),
  starts_at       TEXT NOT NULL, -- ISO-8601 UTC, so string order is time order
  price_cents     INTEGER NOT NULL CHECK (price_cents >= 0),
  seats_available INTEGER NOT NULL CHECK (seats_available >= 0),
  image_url       TEXT
);

CREATE TABLE IF NOT EXISTS bookings (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id      INTEGER NOT NULL REFERENCES users(id),
  -- events with confirmed bookings can't be deleted, so only cancelled ones cascade
  event_id     INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  tickets      INTEGER NOT NULL CHECK (tickets >= 1),
  total_cents  INTEGER NOT NULL CHECK (total_cents >= 0), -- price snapshot at booking time
  booked_at    TEXT NOT NULL,
  status       TEXT NOT NULL CHECK (status IN ('confirmed', 'cancelled')),
  cancelled_at TEXT
);
CREATE INDEX IF NOT EXISTS bookings_user ON bookings(user_id);
CREATE INDEX IF NOT EXISTS bookings_event ON bookings(event_id);
`;

/** Brings databases created by older versions up to the current schema. */
function migrate(db: DB) {
  const columns = (db.prepare('PRAGMA table_info(events)').all() as { name: string }[]).map((c) => c.name);
  if (!columns.includes('image_url')) db.exec('ALTER TABLE events ADD COLUMN image_url TEXT');
}

/** Opens (or creates) the SQLite database and makes sure the schema exists. */
export function openDatabase(path: string): DB {
  const db = new Database(path);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.exec(SCHEMA);
  migrate(db);
  return db;
}
