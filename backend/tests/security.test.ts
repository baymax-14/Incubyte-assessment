import { describe, it, expect, beforeEach, vi } from 'vitest';
import bcrypt from 'bcryptjs';
import { setup, registerUser, adminToken, auth, type TestCtx } from './helpers.js';
import { checkJwtSecret } from '../src/secret.js';

describe('login timing', () => {
  let ctx: TestCtx;
  beforeEach(() => (ctx = setup()));

  it('checks a password even for an unknown email, so response time does not reveal who has an account', async () => {
    const compare = vi.spyOn(bcrypt, 'compareSync');
    const res = await ctx.api.post('/api/auth/login').send({ email: 'nobody@example.com', password: 'password123' });
    expect(res.status).toBe(401);
    expect(compare).toHaveBeenCalledTimes(1);
    compare.mockRestore();
  });
});

describe('checkJwtSecret', () => {
  it('rejects the example value from .env.example', () => {
    expect(() => checkJwtSecret('change-me-to-a-long-random-string')).toThrow(/JWT_SECRET/);
  });

  it('rejects a short secret', () => {
    expect(() => checkJwtSecret('too-short')).toThrow(/at least 32/);
  });

  it('accepts a long random secret', () => {
    const secret = 'k3J9x0QmZ7vB2nL5tR8wY1cF4hG6pA0sD9eU2iO7';
    expect(checkJwtSecret(secret)).toBe(secret);
  });
});

describe('tokens for users that no longer match the database', () => {
  let ctx: TestCtx;
  beforeEach(() => (ctx = setup()));

  it('rejects a valid token whose user no longer exists with 401, not a server error', async () => {
    const token = await registerUser(ctx);
    ctx.db.prepare('DELETE FROM users').run();
    const res = await ctx.api.get('/api/bookings/me').set(auth(token));
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('uses the role stored now, not the one in the token', async () => {
    const token = await adminToken(ctx);
    ctx.db.prepare("UPDATE users SET role = 'user' WHERE email = 'admin@example.com'").run();
    const res = await ctx.api.get('/api/events/stats').set(auth(token));
    expect(res.status).toBe(403);
  });
});
