import { describe, it, expect, beforeEach } from 'vitest';
import { setup, adminToken, auth, type TestCtx } from './helpers.js';

const IMG = 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=1200';

describe('event images', () => {
  let ctx: TestCtx;
  let admin: string;
  const base = {
    code: 'IMG-1',
    name: 'Photo Night',
    venue: 'Hall',
    category: 'concert',
    startsAt: '2027-02-01T10:00:00.000Z',
    ticketPrice: 10,
    seatsAvailable: 5,
  };
  const create = (body: Record<string, unknown>) => ctx.api.post('/api/events').set(auth(admin)).send(body);

  beforeEach(async () => {
    ctx = setup();
    admin = await adminToken(ctx);
  });

  it('stores an optional https image URL', async () => {
    const res = await create({ ...base, imageUrl: IMG });
    expect(res.status).toBe(201);
    expect(res.body.imageUrl).toBe(IMG);
  });

  it('defaults to no image', async () => {
    expect((await create(base)).body.imageUrl).toBeNull();
  });

  it.each([['http://example.com/a.jpg'], ['javascript:alert(1)'], ['not a url'], [`https://x.com/${'a'.repeat(600)}`]])(
    'rejects image URL %s',
    async (imageUrl) => {
      const res = await create({ ...base, imageUrl });
      expect(res.status).toBe(400);
    },
  );

  it('can set and clear the image on update', async () => {
    const { body: event } = await create(base);
    const set = await ctx.api.put(`/api/events/${event.id}`).set(auth(admin)).send({ imageUrl: IMG });
    expect(set.body.imageUrl).toBe(IMG);
    const cleared = await ctx.api.put(`/api/events/${event.id}`).set(auth(admin)).send({ imageUrl: null });
    expect(cleared.status).toBe(200);
    expect(cleared.body.imageUrl).toBeNull();
  });
});
