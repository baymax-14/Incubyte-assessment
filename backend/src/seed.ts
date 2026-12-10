/** Creates (or updates) the admin account from env vars and adds demo events to an empty database. */
import bcrypt from 'bcryptjs';
import { config } from './config.js';
import { openDatabase } from './db.js';
import { EventsService } from './events/events.service.js';

const db = openDatabase(config.databasePath);
const { ADMIN_NAME = 'Admin', ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
  throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters) in .env');
}

db.prepare(
  `INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')
   ON CONFLICT(email) DO UPDATE SET password_hash = excluded.password_hash, role = 'admin'`,
).run(ADMIN_NAME, ADMIN_EMAIL.trim().toLowerCase(), bcrypt.hashSync(ADMIN_PASSWORD, 10));
console.log(`Admin ready: ${ADMIN_EMAIL}`);

// Demo events: created if missing; existing ones only get a photo if they have none.
// Photos are from Unsplash (free to use under the Unsplash licence).
const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=70`;
const inDays = (days: number, hour: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0); // local time of whoever runs the seed
  return d.toISOString();
};
const demo = [
  { code: 'CONC-001', name: 'Midnight Echoes Live', venue: 'Riverside Arena', category: 'concert', startsAt: inDays(12, 19), ticketPrice: 59, seatsAvailable: 250, imageUrl: photo('1540039155733-5bb30b53aa14') },
  { code: 'CONF-001', name: 'Build With AI Summit', venue: 'City Convention Centre', category: 'conference', startsAt: inDays(20, 9), ticketPrice: 199, seatsAvailable: 400, imageUrl: photo('1540575467063-178a50c2df87') },
  { code: 'SPRT-001', name: 'City Derby Final', venue: 'North Stadium', category: 'sports', startsAt: inDays(8, 15), ticketPrice: 35, seatsAvailable: 1200, imageUrl: photo('1522778119026-d647f0596c20') },
  { code: 'THTR-001', name: "A Midsummer Night's Dream", venue: 'Old Royal Theatre', category: 'theatre', startsAt: inDays(15, 18), ticketPrice: 42.5, seatsAvailable: 180, imageUrl: photo('1503095396549-807759245b35') },
  { code: 'CONC-002', name: 'Jazz on the Terrace', venue: 'Blue Note Rooftop', category: 'concert', startsAt: inDays(4, 20), ticketPrice: 28, seatsAvailable: 3, imageUrl: photo('1470229722913-7c0e2dbbafd3') },
  { code: 'CONF-002', name: 'Product Design Meetup', venue: 'Hub Co-working', category: 'conference', startsAt: inDays(30, 17), ticketPrice: 0, seatsAvailable: 60, imageUrl: photo('1505373877841-8d25f7d46678') },
  { code: 'CONC-003', name: 'Neon Bloom Festival', venue: 'Harbour Fields', category: 'concert', startsAt: inDays(26, 16), ticketPrice: 89, seatsAvailable: 2000, imageUrl: photo('1492684223066-81342ee5ff30') },
  { code: 'SPRT-002', name: 'Floodlight Cup Semi-final', venue: 'Eastside Ground', category: 'sports', startsAt: inDays(6, 19), ticketPrice: 18, seatsAvailable: 640, imageUrl: photo('1431324155629-1a6deb1dec8d') },
  { code: 'THTR-002', name: 'The Velvet Room', venue: 'Palace Playhouse', category: 'theatre', startsAt: inDays(18, 19), ticketPrice: 55, seatsAvailable: 120, imageUrl: photo('1507924538820-ede94a04019d') },
] as const;

const events = new EventsService(db, () => new Date());
let added = 0;
for (const e of demo) {
  const existing = db.prepare('SELECT id FROM events WHERE code = ?').get(e.code);
  if (existing) db.prepare('UPDATE events SET image_url = ? WHERE code = ? AND image_url IS NULL').run(e.imageUrl, e.code);
  else (events.create(e), added++);
}
console.log(`Added ${added} demo event(s); ${demo.length - added} already existed`);
