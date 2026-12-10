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

const hasEvents = db.prepare('SELECT 1 FROM events LIMIT 1').get();
if (!hasEvents) {
  const events = new EventsService(db, () => new Date());
  const inDays = (days: number, hour: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    d.setHours(hour, 0, 0, 0); // local time of whoever runs the seed
    return d.toISOString();
  };
  const demo = [
    { code: 'CONC-001', name: 'Midnight Echoes Live', venue: 'Riverside Arena', category: 'concert', startsAt: inDays(12, 19), ticketPrice: 59, seatsAvailable: 250 },
    { code: 'CONF-001', name: 'Build With AI Summit', venue: 'City Convention Centre', category: 'conference', startsAt: inDays(20, 9), ticketPrice: 199, seatsAvailable: 400 },
    { code: 'SPRT-001', name: 'City Derby Final', venue: 'North Stadium', category: 'sports', startsAt: inDays(8, 15), ticketPrice: 35, seatsAvailable: 1200 },
    { code: 'THTR-001', name: 'A Midsummer Night\'s Dream', venue: 'Old Royal Theatre', category: 'theatre', startsAt: inDays(15, 18), ticketPrice: 42.5, seatsAvailable: 180 },
    { code: 'CONC-002', name: 'Jazz on the Terrace', venue: 'Blue Note Rooftop', category: 'concert', startsAt: inDays(4, 20), ticketPrice: 28, seatsAvailable: 3 },
    { code: 'CONF-002', name: 'Product Design Meetup', venue: 'Hub Co-working', category: 'conference', startsAt: inDays(30, 17), ticketPrice: 0, seatsAvailable: 60 },
  ];
  demo.forEach((e) => events.create(e));
  console.log(`Added ${demo.length} demo events`);
}
