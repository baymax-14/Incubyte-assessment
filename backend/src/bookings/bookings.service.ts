import { z } from 'zod';
import type { DB } from '../db.js';
import { AppError, validate } from '../http/errors.js';
import { toCents } from '../money.js';
import type { EventsService } from '../events/events.service.js';

export interface Booking {
  id: number;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: 'confirmed' | 'cancelled';
  cancelledAt: string | null;
  event: { id: number; code: string; name: string; venue: string; category: string; startsAt: string; imageUrl: string | null };
}

const bookSchema = z.object({ tickets: z.number().int('must be a whole number').min(1, 'must be at least 1') });

const SELECT = `SELECT b.id, b.user_id AS userId, b.tickets, b.total_cents / 100.0 AS totalPrice,
  b.booked_at AS bookedAt, b.status, b.cancelled_at AS cancelledAt,
  e.id AS eventId, e.code, e.name, e.venue, e.category, e.starts_at AS startsAt, e.image_url AS imageUrl
  FROM bookings b JOIN events e ON e.id = b.event_id`;

type Row = Omit<Booking, 'event'> & { userId: number; eventId: number } & Omit<Booking['event'], 'id'>;

const toBooking = ({ userId: _u, eventId, code, name, venue, category, startsAt, imageUrl, ...b }: Row): Booking => ({
  ...b,
  event: { id: eventId, code, name, venue, category, startsAt, imageUrl },
});

export class BookingsService {
  constructor(
    private readonly db: DB,
    private readonly events: EventsService,
    private readonly now: () => Date,
  ) {}

  book(userId: number, eventId: number, input: unknown): Booking {
    const { tickets } = validate(bookSchema, input);
    const now = this.now().toISOString();

    // One transaction: the conditional UPDATE is the real guard against overselling.
    return this.db.transaction(() => {
      const event = this.events.get(eventId);
      if (event.startsAt <= now) throw new AppError(409, 'EVENT_STARTED', 'This event has already started');
      const { changes } = this.db
        .prepare('UPDATE events SET seats_available = seats_available - ? WHERE id = ? AND seats_available >= ?')
        .run(tickets, eventId, tickets);
      if (changes === 0) {
        throw new AppError(409, 'NOT_ENOUGH_SEATS', `Only ${event.seatsAvailable} seat(s) left for this event`);
      }
      const { lastInsertRowid } = this.db
        .prepare(
          `INSERT INTO bookings (user_id, event_id, tickets, total_cents, booked_at, status)
           VALUES (?, ?, ?, ?, ?, 'confirmed')`,
        )
        .run(userId, eventId, tickets, toCents(event.ticketPrice) * tickets, now);
      return this.get(Number(lastInsertRowid));
    })();
  }

  listForUser(userId: number): Booking[] {
    const rows = this.db.prepare(`${SELECT} WHERE b.user_id = ? ORDER BY b.booked_at DESC, b.id DESC`).all(userId) as Row[];
    return rows.map(toBooking);
  }

  cancel(userId: number, bookingId: number): Booking {
    const now = this.now().toISOString();
    return this.db.transaction(() => {
      const row = this.row(bookingId);
      if (row.userId !== userId) throw new AppError(403, 'NOT_BOOKING_OWNER', 'You can only cancel your own bookings');
      if (row.status === 'cancelled') throw new AppError(409, 'ALREADY_CANCELLED', 'This booking is already cancelled');
      if (row.startsAt <= now) throw new AppError(409, 'EVENT_STARTED', 'Bookings cannot be cancelled after the event starts');
      this.db.prepare("UPDATE bookings SET status = 'cancelled', cancelled_at = ? WHERE id = ?").run(now, bookingId);
      this.db.prepare('UPDATE events SET seats_available = seats_available + ? WHERE id = ?').run(row.tickets, row.eventId);
      return this.get(bookingId);
    })();
  }

  private get(id: number): Booking {
    return toBooking(this.row(id));
  }

  private row(id: number): Row {
    const row = this.db.prepare(`${SELECT} WHERE b.id = ?`).get(id) as Row | undefined;
    if (!row) throw new AppError(404, 'BOOKING_NOT_FOUND', 'Booking not found');
    return row;
  }
}
