import { describe, it, expect, beforeEach } from 'vitest';
import jwt from 'jsonwebtoken';
import { setup, JWT_SECRET, type TestCtx } from './helpers.js';

describe('POST /api/auth/register', () => {
  let ctx: TestCtx;
  beforeEach(() => (ctx = setup()));

  it('creates a user with role "user" and returns a token', async () => {
    const res = await ctx.api
      .post('/api/auth/register')
      .send({ name: 'Asha', email: 'Asha@Example.com', password: 'password123' });

    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ name: 'Asha', email: 'asha@example.com', role: 'user' });
    expect(res.body.user).not.toHaveProperty('passwordHash');
    expect(res.body.user).not.toHaveProperty('password_hash');
    const payload = jwt.verify(res.body.token, JWT_SECRET) as jwt.JwtPayload;
    expect(payload.sub).toBe(String(res.body.user.id));
    expect(payload.role).toBe('user');
  });

  it('ignores a role sent by the client', async () => {
    const res = await ctx.api
      .post('/api/auth/register')
      .send({ name: 'Eve', email: 'eve@example.com', password: 'password123', role: 'admin' });
    expect(res.body.user.role).toBe('user');
  });

  it('rejects a duplicate email regardless of case', async () => {
    await ctx.api.post('/api/auth/register').send({ name: 'A', email: 'a@example.com', password: 'password123' });
    const res = await ctx.api.post('/api/auth/register').send({ name: 'B', email: 'A@example.com', password: 'password123' });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_TAKEN');
  });

  it.each([
    [{ email: 'a@example.com', password: 'password123' }],
    [{ name: 'A', email: 'not-an-email', password: 'password123' }],
    [{ name: 'A', email: 'a@example.com', password: 'short' }],
    [{ name: '   ', email: 'a@example.com', password: 'password123' }],
  ])('rejects invalid input %j', async (body) => {
    const res = await ctx.api.post('/api/auth/register').send(body);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.message).toBeTruthy();
  });
});

describe('POST /api/auth/login', () => {
  let ctx: TestCtx;
  beforeEach(async () => {
    ctx = setup();
    await ctx.api.post('/api/auth/register').send({ name: 'Asha', email: 'asha@example.com', password: 'password123' });
  });

  it('returns the user and a token for valid credentials', async () => {
    const res = await ctx.api.post('/api/auth/login').send({ email: 'ASHA@example.com', password: 'password123' });
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe('asha@example.com');
    expect(typeof res.body.token).toBe('string');
  });

  it.each([
    ['wrong password', { email: 'asha@example.com', password: 'wrongpass1' }],
    ['unknown email', { email: 'nobody@example.com', password: 'password123' }],
  ])('rejects %s with the same generic error', async (_label, body) => {
    const res = await ctx.api.post('/api/auth/login').send(body);
    expect(res.status).toBe(401);
    expect(res.body.error).toEqual({ code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' });
  });

  it('rejects a missing password with a validation error', async () => {
    const res = await ctx.api.post('/api/auth/login').send({ email: 'asha@example.com' });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login: too many failed attempts', () => {
  let ctx: TestCtx;
  const login = (password: string, email = 'asha@example.com') => ctx.api.post('/api/auth/login').send({ email, password });
  const failTimes = async (n: number) => {
    for (let i = 0; i < n; i++) expect((await login('wrongpass1')).status).toBe(401);
  };
  beforeEach(async () => {
    ctx = setup();
    await ctx.api.post('/api/auth/register').send({ name: 'Asha', email: 'asha@example.com', password: 'password123' });
  });

  it('blocks the email after 5 failures, even with the right password', async () => {
    await failTimes(5);
    const res = await login('password123');
    expect(res.status).toBe(429);
    expect(res.body.error.code).toBe('TOO_MANY_ATTEMPTS');
  });

  it('lets the user try again 15 minutes later', async () => {
    await failTimes(5);
    ctx.clock.now = new Date(ctx.clock.now.getTime() + 15 * 60_000);
    expect((await login('password123')).status).toBe(200);
  });

  it('starts counting again after a successful login', async () => {
    await failTimes(4);
    expect((await login('password123')).status).toBe(200);
    await failTimes(4);
    expect((await login('password123')).status).toBe(200);
  });

  it('does not block other emails', async () => {
    await failTimes(5);
    expect((await login('password123', 'nobody@example.com')).status).toBe(401);
  });
});
