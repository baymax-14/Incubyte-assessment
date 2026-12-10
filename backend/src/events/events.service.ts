import { z } from 'zod';
import type { DB } from '../db.js';
import { AppError, validate } from '../http/errors.js';
import { toCents } from '../money.js';

export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const;

export interface Event {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: (typeof CATEGORIES)[number];
  startsAt: string;
  ticketPrice: number;
  seatsAvailable: number;
  imageUrl: string | null;
}

// Upper bounds keep values far from integer overflow in cents and seat sums.
const MAX_PRICE = 100_000;
const MAX_SEATS = 1_000_000;
const seatCount = z.number().int('must be a whole number').max(MAX_SEATS, `must be at most ${MAX_SEATS}`);

/** Money is stored in integer cents; the API speaks in decimal units with at most 2 decimals. */
const price = z
  .number()
  .nonnegative()
  .max(MAX_PRICE, `must be at most ${MAX_PRICE}`)
  .refine((n) => Math.abs(toCents(n) - n * 100) < 1e-6, 'must have at most 2 decimal places');
const isoDate = z.iso.datetime({ offset: true }).transform((s) => new Date(s).toISOString());

const eventFields = {
  code: z.string().trim().min(1, 'is required').max(30).toUpperCase(),
  name: z.string().trim().min(1, 'is required').max(200),
  venue: z.string().trim().min(1, 'is required').max(200),
  category: z.enum(CATEGORIES),
  startsAt: isoDate,
  ticketPrice: price,
  // https only, so a stored URL can't be used to run script or mix insecure content into the page
  imageUrl: z.string().trim().max(500).pipe(z.url({ protocol: /^https$/, message: 'must be an https URL' })).nullable().optional(),
};
const createSchema = z.object({ ...eventFields, seatsAvailable: seatCount.min(0) });
// Seats only change through add-seats, bookings and cancellations, so PUT rejects them (strict).
const updateSchema = z.object(eventFields).partial().strict();

const addSeatsSchema = z.object({ seats: seatCount.min(1, 'must be at least 1') });

const searchSchema = z.object({
  name: z.string().trim().optional(),
  venue: z.string().trim().optional(),
  category: z.enum(CATEGORIES).optional(),
  from: isoDate.optional(),
  to: isoDate.optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
  sort: z.enum(['date', 'price_asc', 'price_desc']).default('date'),
});

const ORDER_BY = {
  date: 'starts_at, id',
  price_asc: 'price_cents, starts_at, id',
  price_desc: 'price_cents DESC, starts_at, id',
} as const;

const SELECT = `SELECT id, code, name, venue, category, starts_at AS startsAt,
  price_cents / 100.0 AS ticketPrice, seats_available AS seatsAvailable, image_url AS imageUrl FROM events`;

const escapeLike = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

export class EventsService {
  constructor(
    private readonly db: DB,
    private readonly now: () => Date,
  ) {}

  listUpcoming(): Event[] {
    return this.search({});
  }

  search(query: unknown): Event[] {
    const q = validate(searchSchema, query);
    const where = ['starts_at > ?'];
    const params: unknown[] = [this.now().toISOString()];
    const add = (clause: string, value: unknown) => {
      where.push(clause);
      params.push(value);
    };
    if (q.name) add("name LIKE ? ESCAPE '\\'", `%${escapeLike(q.name)}%`);
    if (q.venue) add("venue LIKE ? ESCAPE '\\'", `%${escapeLike(q.venue)}%`);
    if (q.category) add('category = ?', q.category);
    if (q.from) add('starts_at >= ?', q.from);
    if (q.to) add('starts_at <= ?', q.to);
    if (q.minPrice !== undefined) add('price_cents >= ?', toCents(q.minPrice));
    if (q.maxPrice !== undefined) add('price_cents <= ?', toCents(q.maxPrice));
    return this.db.prepare(`${SELECT} WHERE ${where.join(' AND ')} ORDER BY ${ORDER_BY[q.sort]}`).all(...params) as Event[];
  }

  /** Sales summary for the admin dashboard; cancelled bookings don't count. */
  stats() {
    const totals = this.db
      .prepare(
        `SELECT COUNT(*) AS confirmedBookings, COALESCE(SUM(tickets), 0) AS ticketsSold,
           COALESCE(SUM(total_cents), 0) / 100.0 AS revenue
         FROM bookings WHERE status = 'confirmed'`,
      )
      .get() as { confirmedBookings: number; ticketsSold: number; revenue: number };
    const { upcomingEvents } = this.db
      .prepare('SELECT COUNT(*) AS upcomingEvents FROM events WHERE starts_at > ?')
      .get(this.now().toISOString()) as { upcomingEvents: number };
    const rows = this.db
      .prepare("SELECT event_id AS id, SUM(tickets) AS sold FROM bookings WHERE status = 'confirmed' GROUP BY event_id")
      .all() as { id: number; sold: number }[];
    return { upcomingEvents, ...totals, soldByEvent: Object.fromEntries(rows.map((r) => [r.id, r.sold])) };
  }

  get(id: number): Event {
    const event = this.db.prepare(`${SELECT} WHERE id = ?`).get(id) as Event | undefined;
    if (!event) throw new AppError(404, 'EVENT_NOT_FOUND', 'Event not found');
    return event;
  }

  create(input: unknown): Event {
    const e = validate(createSchema, input);
    this.assertFuture(e.startsAt);
    this.assertCodeFree(e.code);
    const { lastInsertRowid } = this.db
      .prepare(
        `INSERT INTO events (code, name, venue, category, starts_at, price_cents, seats_available, image_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(e.code, e.name, e.venue, e.category, e.startsAt, toCents(e.ticketPrice), e.seatsAvailable, e.imageUrl ?? null);
    return this.get(Number(lastInsertRowid));
  }

  update(id: number, input: unknown): Event {
    const changes = validate(updateSchema, input);
    const current = this.get(id);
    // Only a new date has to be in the future; resending the current one is fine even after the event started.
    if (changes.startsAt && changes.startsAt !== current.startsAt) this.assertFuture(changes.startsAt);
    if (changes.code) this.assertCodeFree(changes.code, id);
    const next = { ...current, ...changes };
    this.db
      .prepare(
        `UPDATE events SET code = ?, name = ?, venue = ?, category = ?, starts_at = ?, price_cents = ?, image_url = ?
         WHERE id = ?`,
      )
      .run(next.code, next.name, next.venue, next.category, next.startsAt, toCents(next.ticketPrice), next.imageUrl ?? null, id);
    return this.get(id);
  }

  delete(id: number): void {
    this.get(id);
    const booked = this.db.prepare("SELECT 1 FROM bookings WHERE event_id = ? AND status = 'confirmed'").get(id);
    // Keeps users' booking history intact; admins cancel or wait instead.
    if (booked) throw new AppError(409, 'EVENT_HAS_BOOKINGS', 'This event has confirmed bookings and cannot be deleted');
    this.db.prepare('DELETE FROM events WHERE id = ?').run(id);
  }

  addSeats(id: number, input: unknown): Event {
    const { seats } = validate(addSeatsSchema, input);
    this.get(id);
    this.db.prepare('UPDATE events SET seats_available = seats_available + ? WHERE id = ?').run(seats, id);
    return this.get(id);
  }

  private assertFuture(startsAt: string) {
    if (startsAt <= this.now().toISOString()) {
      throw new AppError(400, 'VALIDATION_ERROR', 'startsAt: must be in the future');
    }
  }

  private assertCodeFree(code: string, exceptId?: number) {
    const clash = this.db.prepare('SELECT id FROM events WHERE code = ? AND id IS NOT ?').get(code, exceptId ?? null);
    if (clash) throw new AppError(409, 'EVENT_CODE_TAKEN', `Event code ${code} is already in use`);
  }
}
