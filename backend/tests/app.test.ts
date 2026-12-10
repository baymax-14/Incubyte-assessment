import { describe, it, expect } from 'vitest';
import { setup, registerUser, auth } from './helpers.js';

describe('app-level behaviour', () => {
  it('returns a JSON 404 for unknown API routes', async () => {
    const ctx = setup();
    const token = await registerUser(ctx);
    const res = await ctx.api.get('/api/nope').set(auth(token));
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('returns a clear 400 for malformed JSON', async () => {
    const res = await setup().api.post('/api/auth/login').set('Content-Type', 'application/json').send('{bad');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_JSON');
  });
});
