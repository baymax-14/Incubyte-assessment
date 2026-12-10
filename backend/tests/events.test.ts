import { describe, it, expect, beforeEach } from 'vitest';
import { setup, registerUser, adminToken, auth, type TestCtx } from './helpers.js';

const futureEvent = (overrides: Record<string, unknown> = {}) => ({
  code: 'CONC-001',
  name: 'Rock Night',
  venue: 'Arena One',
  category: 'concert',
  startsAt: '2027-03-01T18:30:00.000Z',
  ticketPrice: 49.99,
  seatsAvailable: 100,
  ...overrides,
});

describe('events API', () => {
  let ctx: TestCtx;
  let admin: string;
  let user: string;

  beforeEach(async () => {
    ctx = setup();
    admin = await adminToken(ctx);
    user = await registerUser(ctx);
  });

  const create = (body: Record<string, unknown>) => ctx.api.post('/api/events').set(auth(admin)).send(body);

  describe('authentication and authorisation', () => {
    it('rejects requests without a token', async () => {
      const res = await ctx.api.get('/api/events');
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('UNAUTHENTICATED');
    });

    it('rejects an invalid token', async () => {
      const res = await ctx.api.get('/api/events').set(auth('not-a-jwt'));
      expect(res.status).toBe(401);
    });

    it.each([
      ['POST', '/api/events'],
      ['PUT', '/api/events/1'],
      ['DELETE', '/api/events/1'],
    ])('forbids a regular user from %s %s', async (method, path) => {
      const res = await ctx.api[method.toLowerCase() as 'post' | 'put' | 'delete'](path)
        .set(auth(user))
        .send(futureEvent());
      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe('FORBIDDEN');
    });
  });

  describe('POST /api/events', () => {
    it('creates an event and returns it', async () => {
      const res = await create(futureEvent());
      expect(res.status).toBe(201);
      expect(res.body).toEqual({ id: expect.any(Number), ...futureEvent(), imageUrl: null });
    });

    it('normalises the event code to upper case', async () => {
      const res = await create(futureEvent({ code: ' conc-xyz ' }));
      expect(res.body.code).toBe('CONC-XYZ');
    });

    it('rejects a duplicate event code (case-insensitive)', async () => {
      await create(futureEvent());
      const res = await create(futureEvent({ code: 'conc-001', name: 'Other' }));
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('EVENT_CODE_TAKEN');
      expect(res.body.error.message).toContain('CONC-001');
    });

    it.each([
      ['missing name', { name: undefined }],
      ['unknown category', { category: 'circus' }],
      ['negative price', { ticketPrice: -1 }],
      ['price with fractions of a cent', { ticketPrice: 10.005 }],
      ['fractional seats', { seatsAvailable: 1.5 }],
      ['negative seats', { seatsAvailable: -3 }],
      ['absurdly high price', { ticketPrice: 1e20 }],
      ['absurdly many seats', { seatsAvailable: 1e12 }],
      ['invalid date', { startsAt: 'tomorrow' }],
      ['date in the past', { startsAt: '2026-12-31T23:00:00.000Z' }],
    ])('rejects %s', async (_label, override) => {
      const res = await create(futureEvent(override));
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('GET /api/events', () => {
    it('lists only upcoming events, soonest first', async () => {
      await create(futureEvent({ code: 'B', startsAt: '2027-05-01T10:00:00.000Z' }));
      await create(futureEvent({ code: 'A', startsAt: '2027-02-01T10:00:00.000Z' }));
      ctx.clock.now = new Date('2027-03-01T00:00:00.000Z'); // event A is now in the past

      const res = await ctx.api.get('/api/events').set(auth(user));
      expect(res.status).toBe(200);
      expect(res.body.map((e: { code: string }) => e.code)).toEqual(['B']);
    });

    it('sorts by start time', async () => {
      await create(futureEvent({ code: 'LATE', startsAt: '2027-06-01T10:00:00.000Z' }));
      await create(futureEvent({ code: 'EARLY', startsAt: '2027-02-01T10:00:00.000Z' }));
      const res = await ctx.api.get('/api/events').set(auth(user));
      expect(res.body.map((e: { code: string }) => e.code)).toEqual(['EARLY', 'LATE']);
    });
  });

  describe('GET /api/events/search', () => {
    beforeEach(async () => {
      await create(futureEvent({ code: 'E1', name: 'Rock Night', venue: 'Arena One', category: 'concert', ticketPrice: 50, startsAt: '2027-02-10T18:00:00.000Z' }));
      await create(futureEvent({ code: 'E2', name: 'Tech Summit', venue: 'Expo Hall', category: 'conference', ticketPrice: 200, startsAt: '2027-03-10T09:00:00.000Z' }));
      await create(futureEvent({ code: 'E3', name: 'Cup Final', venue: 'Arena One', category: 'sports', ticketPrice: 80, startsAt: '2027-04-10T15:00:00.000Z' }));
      await create(futureEvent({ code: 'E4', name: 'Hamlet', venue: 'Old Theatre', category: 'theatre', ticketPrice: 30, startsAt: '2027-05-10T19:00:00.000Z' }));
    });

    const search = async (query: Record<string, string>) => {
      const res = await ctx.api.get('/api/events/search').query(query).set(auth(user));
      return { status: res.status, codes: Array.isArray(res.body) ? res.body.map((e: { code: string }) => e.code) : res.body };
    };

    it('matches name partially and case-insensitively', async () => {
      expect((await search({ name: 'rock' })).codes).toEqual(['E1']);
    });

    it('filters by venue', async () => {
      expect((await search({ venue: 'arena' })).codes).toEqual(['E1', 'E3']);
    });

    it('filters by category', async () => {
      expect((await search({ category: 'theatre' })).codes).toEqual(['E4']);
    });

    it('filters by date range (inclusive)', async () => {
      expect((await search({ from: '2027-03-10T09:00:00.000Z', to: '2027-04-10T15:00:00.000Z' })).codes).toEqual(['E2', 'E3']);
    });

    it('filters by price range (inclusive)', async () => {
      expect((await search({ minPrice: '50', maxPrice: '80' })).codes).toEqual(['E1', 'E3']);
    });

    it('combines filters with AND', async () => {
      expect((await search({ venue: 'arena', category: 'sports' })).codes).toEqual(['E3']);
    });

    it('returns every upcoming event when no filter is given', async () => {
      expect((await search({})).codes).toEqual(['E1', 'E2', 'E3', 'E4']);
    });

    it('never returns past events', async () => {
      ctx.clock.now = new Date('2027-03-01T00:00:00.000Z');
      expect((await search({ venue: 'arena' })).codes).toEqual(['E3']);
    });

    it('treats LIKE wildcards in text filters literally', async () => {
      expect((await search({ name: '%' })).codes).toEqual([]);
    });

    it.each([[{ minPrice: 'cheap' }], [{ category: 'circus' }], [{ from: 'soon' }]])('rejects invalid filter %j', async (query) => {
      expect((await search(query)).status).toBe(400);
    });
  });

  describe('PUT /api/events/:id', () => {
    it('updates the given fields and keeps the rest', async () => {
      const { body: event } = await create(futureEvent());
      const res = await ctx.api.put(`/api/events/${event.id}`).set(auth(admin)).send({ name: 'Rock Night II', ticketPrice: 60 });
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ ...event, name: 'Rock Night II', ticketPrice: 60 });
    });

    it('allows an event to keep its own code', async () => {
      const { body: event } = await create(futureEvent());
      const res = await ctx.api.put(`/api/events/${event.id}`).set(auth(admin)).send({ code: 'conc-001' });
      expect(res.status).toBe(200);
    });

    it("rejects taking another event's code", async () => {
      await create(futureEvent({ code: 'TAKEN' }));
      const { body: event } = await create(futureEvent({ code: 'MINE' }));
      const res = await ctx.api.put(`/api/events/${event.id}`).set(auth(admin)).send({ code: 'taken' });
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('EVENT_CODE_TAKEN');
    });

    it('does not allow seats to be edited directly', async () => {
      const { body: event } = await create(futureEvent());
      const res = await ctx.api.put(`/api/events/${event.id}`).set(auth(admin)).send({ seatsAvailable: 5 });
      expect(res.status).toBe(400);
    });

    it('rejects moving the event into the past', async () => {
      const { body: event } = await create(futureEvent());
      const res = await ctx.api.put(`/api/events/${event.id}`).set(auth(admin)).send({ startsAt: '2026-01-01T00:00:00.000Z' });
      expect(res.status).toBe(400);
    });

    it('allows editing other fields of an event that has already started', async () => {
      const { body: event } = await create(futureEvent());
      ctx.clock.now = new Date('2027-03-02T00:00:00.000Z');
      const res = await ctx.api
        .put(`/api/events/${event.id}`)
        .set(auth(admin))
        .send({ name: 'Renamed', startsAt: event.startsAt }); // the edit form resends the unchanged date
      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Renamed');
    });

    it('returns 404 for an unknown event', async () => {
      const res = await ctx.api.put('/api/events/999').set(auth(admin)).send({ name: 'X' });
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('EVENT_NOT_FOUND');
    });
  });

  describe('DELETE /api/events/:id', () => {
    it('deletes the event', async () => {
      const { body: event } = await create(futureEvent());
      const res = await ctx.api.delete(`/api/events/${event.id}`).set(auth(admin));
      expect(res.status).toBe(204);
      const list = await ctx.api.get('/api/events').set(auth(user));
      expect(list.body).toEqual([]);
    });

    it('returns 404 for an unknown event', async () => {
      const res = await ctx.api.delete('/api/events/999').set(auth(admin));
      expect(res.status).toBe(404);
    });

    it('returns 404 for a non-numeric id', async () => {
      const res = await ctx.api.delete('/api/events/abc').set(auth(admin));
      expect(res.status).toBe(404);
    });
  });
});
