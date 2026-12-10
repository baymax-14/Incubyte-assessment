import { describe, it, expect, beforeEach } from 'vitest';
import { setup, registerUser, adminToken, auth, NOW, type TestCtx } from './helpers.js';

describe('bookings API', () => {
  let ctx: TestCtx;
  let admin: string;
  let user: string;
  let eventId: number;

  const createEvent = async (overrides: Record<string, unknown> = {}) => {
    const res = await ctx.api
      .post('/api/events')
      .set(auth(admin))
      .send({
        code: `EV-${Math.random().toString(36).slice(2, 8)}`,
        name: 'Jazz Evening',
        venue: 'Blue Hall',
        category: 'concert',
        startsAt: '2027-02-01T20:00:00.000Z',
        ticketPrice: 25.5,
        seatsAvailable: 10,
        ...overrides,
      });
    return res.body.id as number;
  };
  const seatsOf = (id: number) =>
    (ctx.db.prepare('SELECT seats_available AS s FROM events WHERE id = ?').get(id) as { s: number }).s;
  const book = (tickets: unknown, token = user, id = eventId) =>
    ctx.api.post(`/api/events/${id}/book`).set(auth(token)).send({ tickets });

  beforeEach(async () => {
    ctx = setup();
    admin = await adminToken(ctx);
    user = await registerUser(ctx);
    eventId = await createEvent();
  });

  describe('POST /api/events/:id/book', () => {
    it('books tickets, stores the booking and decreases seats', async () => {
      const res = await book(2);
      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        id: expect.any(Number),
        tickets: 2,
        totalPrice: 51,
        status: 'confirmed',
        bookedAt: NOW.toISOString(),
        cancelledAt: null,
        event: { id: eventId, name: 'Jazz Evening', venue: 'Blue Hall', startsAt: '2027-02-01T20:00:00.000Z' },
      });
      expect(seatsOf(eventId)).toBe(8);
    });

    it('allows booking every remaining seat', async () => {
      expect((await book(10)).status).toBe(201);
      expect(seatsOf(eventId)).toBe(0);
    });

    it.each([[0], [-1], [1.5], ['2'], [null], [undefined]])('rejects tickets = %j and leaves seats unchanged', async (tickets) => {
      const res = await book(tickets);
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(seatsOf(eventId)).toBe(10);
    });

    it('rejects more tickets than seats available and leaves seats unchanged', async () => {
      const res = await book(11);
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('NOT_ENOUGH_SEATS');
      expect(res.body.error.message).toContain('10');
      expect(seatsOf(eventId)).toBe(10);
    });

    it('rejects booking a sold-out event', async () => {
      await book(10);
      const res = await book(1);
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('NOT_ENOUGH_SEATS');
    });

    it.each([
      ['has started', '2027-02-01T20:00:00.000Z'],
      ['is over', '2027-02-02T00:00:00.000Z'],
    ])('rejects booking an event that %s', async (_label, now) => {
      ctx.clock.now = new Date(now);
      const res = await book(1);
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('EVENT_STARTED');
      expect(seatsOf(eventId)).toBe(10);
    });

    it('returns 404 for an unknown event', async () => {
      const res = await book(1, user, 999);
      expect(res.status).toBe(404);
    });

    it('requires authentication', async () => {
      const res = await ctx.api.post(`/api/events/${eventId}/book`).send({ tickets: 1 });
      expect(res.status).toBe(401);
    });

    it('never oversells under concurrent requests', async () => {
      const results = await Promise.all([book(4), book(4), book(4)]);
      expect(results.filter((r) => r.status === 201)).toHaveLength(2);
      expect(seatsOf(eventId)).toBe(2);
    });

    it('keeps the price paid when the event price changes later', async () => {
      await book(2);
      await ctx.api.put(`/api/events/${eventId}`).set(auth(admin)).send({ ticketPrice: 99 });
      const res = await ctx.api.get('/api/bookings/me').set(auth(user));
      expect(res.body[0].totalPrice).toBe(51);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    const addSeats = (seats: unknown, token = admin, id = eventId) =>
      ctx.api.post(`/api/events/${id}/add-seats`).set(auth(token)).send({ seats });

    it('adds seats and returns the updated event', async () => {
      const res = await addSeats(50);
      expect(res.status).toBe(200);
      expect(res.body.seatsAvailable).toBe(60);
      expect(seatsOf(eventId)).toBe(60);
    });

    it('is admin only', async () => {
      expect((await addSeats(5, user)).status).toBe(403);
    });

    it.each([[0], [-5], [2.5], ['5'], [undefined]])('rejects seats = %j', async (seats) => {
      expect((await addSeats(seats)).status).toBe(400);
      expect(seatsOf(eventId)).toBe(10);
    });

    it('rejects adding an absurd number of seats', async () => {
      expect((await addSeats(1e12)).status).toBe(400);
    });

    it('returns 404 for an unknown event', async () => {
      expect((await addSeats(5, admin, 999)).status).toBe(404);
    });
  });

  describe('GET /api/bookings/me', () => {
    it("returns only the caller's bookings, newest first", async () => {
      const other = await registerUser(ctx, 'other@example.com');
      await book(1);
      ctx.clock.now = new Date(NOW.getTime() + 60_000);
      await book(3);
      await book(2, other);

      const res = await ctx.api.get('/api/bookings/me').set(auth(user));
      expect(res.status).toBe(200);
      expect(res.body.map((b: { tickets: number }) => b.tickets)).toEqual([3, 1]);
    });

    it('returns an empty list when the user has no bookings', async () => {
      const res = await ctx.api.get('/api/bookings/me').set(auth(user));
      expect(res.body).toEqual([]);
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    const cancel = (id: number, token = user) => ctx.api.post(`/api/bookings/${id}/cancel`).set(auth(token));

    it('cancels the booking and returns its seats', async () => {
      const { body: booking } = await book(3);
      ctx.clock.now = new Date(NOW.getTime() + 1000);
      const res = await cancel(booking.id);
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ id: booking.id, status: 'cancelled', cancelledAt: ctx.clock.now.toISOString() });
      expect(seatsOf(eventId)).toBe(10);
    });

    it('cannot cancel the same booking twice', async () => {
      const { body: booking } = await book(3);
      await cancel(booking.id);
      const res = await cancel(booking.id);
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('ALREADY_CANCELLED');
      expect(seatsOf(eventId)).toBe(10);
    });

    it("cannot cancel someone else's booking, even as admin", async () => {
      const { body: booking } = await book(3);
      const other = await registerUser(ctx, 'other@example.com');
      for (const token of [other, admin]) {
        const res = await cancel(booking.id, token);
        expect(res.status).toBe(403);
        expect(res.body.error.code).toBe('NOT_BOOKING_OWNER');
      }
      expect(seatsOf(eventId)).toBe(7);
    });

    it('cannot cancel once the event has started', async () => {
      const { body: booking } = await book(3);
      ctx.clock.now = new Date('2027-02-01T20:00:00.000Z');
      const res = await cancel(booking.id);
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('EVENT_STARTED');
      expect(seatsOf(eventId)).toBe(7);
    });

    it('returns 404 for an unknown booking', async () => {
      const res = await cancel(999);
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('BOOKING_NOT_FOUND');
    });
  });

  describe('deleting events with bookings', () => {
    it('refuses to delete an event that has confirmed bookings', async () => {
      await book(1);
      const res = await ctx.api.delete(`/api/events/${eventId}`).set(auth(admin));
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('EVENT_HAS_BOOKINGS');
    });

    it('allows deleting once every booking is cancelled', async () => {
      const { body: booking } = await book(1);
      await ctx.api.post(`/api/bookings/${booking.id}/cancel`).set(auth(user));
      const res = await ctx.api.delete(`/api/events/${eventId}`).set(auth(admin));
      expect(res.status).toBe(204);
    });
  });
});
