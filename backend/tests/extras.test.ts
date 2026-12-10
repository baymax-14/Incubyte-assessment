import { describe, it, expect, beforeEach } from 'vitest';
import { setup, registerUser, adminToken, auth, type TestCtx } from './helpers.js';

describe('event details, sorting and admin stats', () => {
  let ctx: TestCtx;
  let admin: string;
  let user: string;

  const create = async (code: string, ticketPrice: number, startsAt: string, seatsAvailable = 10) =>
    (
      await ctx.api
        .post('/api/events')
        .set(auth(admin))
        .send({ code, name: `Event ${code}`, venue: 'Hall', category: 'concert', startsAt, ticketPrice, seatsAvailable })
    ).body as { id: number };

  beforeEach(async () => {
    ctx = setup();
    admin = await adminToken(ctx);
    user = await registerUser(ctx);
  });

  describe('GET /api/events/:id', () => {
    it('returns one event', async () => {
      const { id } = await create('A', 20, '2027-02-01T10:00:00.000Z');
      const res = await ctx.api.get(`/api/events/${id}`).set(auth(user));
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ id, code: 'A', ticketPrice: 20 });
    });

    it('still returns an event after it has started, so bookings can link to it', async () => {
      const { id } = await create('A', 20, '2027-02-01T10:00:00.000Z');
      ctx.clock.now = new Date('2027-03-01T00:00:00.000Z');
      expect((await ctx.api.get(`/api/events/${id}`).set(auth(user))).status).toBe(200);
    });

    it('returns 404 for an unknown event', async () => {
      const res = await ctx.api.get('/api/events/999').set(auth(user));
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('EVENT_NOT_FOUND');
    });

    it('requires authentication', async () => {
      expect((await ctx.api.get('/api/events/1')).status).toBe(401);
    });
  });

  describe('sorting search results', () => {
    beforeEach(async () => {
      await create('MID', 50, '2027-02-01T10:00:00.000Z');
      await create('CHEAP', 10, '2027-03-01T10:00:00.000Z');
      await create('PRICEY', 90, '2027-01-15T10:00:00.000Z');
    });
    const codes = async (sort?: string) =>
      (await ctx.api.get('/api/events/search').query(sort ? { sort } : {}).set(auth(user))).body.map((e: { code: string }) => e.code);

    it('sorts by date by default', async () => expect(await codes()).toEqual(['PRICEY', 'MID', 'CHEAP']));
    it('sorts by price, low to high', async () => expect(await codes('price_asc')).toEqual(['CHEAP', 'MID', 'PRICEY']));
    it('sorts by price, high to low', async () => expect(await codes('price_desc')).toEqual(['PRICEY', 'MID', 'CHEAP']));
    it('rejects an unknown sort', async () => {
      expect((await ctx.api.get('/api/events/search').query({ sort: 'random' }).set(auth(user))).status).toBe(400);
    });
  });

  describe('GET /api/events/stats', () => {
    it('summarises sales for admins, counting only confirmed bookings', async () => {
      const a = await create('A', 20, '2027-02-01T10:00:00.000Z');
      const b = await create('B', 5.5, '2027-02-02T10:00:00.000Z');
      const book = (id: number, tickets: number) =>
        ctx.api.post(`/api/events/${id}/book`).set(auth(user)).send({ tickets });
      await book(a.id, 3);
      await book(b.id, 2);
      const { body: toCancel } = await book(a.id, 1);
      await ctx.api.post(`/api/bookings/${toCancel.id}/cancel`).set(auth(user));

      const res = await ctx.api.get('/api/events/stats').set(auth(admin));
      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        upcomingEvents: 2,
        confirmedBookings: 2,
        ticketsSold: 5,
        revenue: 71,
        soldByEvent: { [a.id]: 3, [b.id]: 2 },
      });
    });

    it('is admin only', async () => {
      expect((await ctx.api.get('/api/events/stats').set(auth(user))).status).toBe(403);
    });
  });
});
