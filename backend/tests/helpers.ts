import request from 'supertest';
import bcrypt from 'bcryptjs';
import { createApp } from '../src/app.js';
import { openDatabase } from '../src/db.js';

export const NOW = new Date('2027-01-01T10:00:00.000Z');
export const JWT_SECRET = 'test-secret';

/** Fresh app on its own SQLite database with a fixed clock, so tests never depend on the real date. */
export function setup() {
  const db = openDatabase(':memory:');
  const clock = { now: NOW };
  const app = createApp({ db, jwtSecret: JWT_SECRET, now: () => clock.now });
  return { app, db, clock, api: request(app) };
}

export type TestCtx = ReturnType<typeof setup>;

export async function registerUser(ctx: TestCtx, email = 'user@example.com', password = 'password123') {
  const res = await ctx.api.post('/api/auth/register').send({ name: 'Test User', email, password });
  return res.body.token as string;
}

/** Admins are never created through the public API, so tests insert one directly. */
export async function adminToken(ctx: TestCtx) {
  const hash = bcrypt.hashSync('adminpass123', 4);
  ctx.db
    .prepare("INSERT INTO users (name, email, password_hash, role) VALUES ('Admin', 'admin@example.com', ?, 'admin')")
    .run(hash);
  const res = await ctx.api.post('/api/auth/login').send({ email: 'admin@example.com', password: 'adminpass123' });
  return res.body.token as string;
}

export const auth = (token: string) => ({ Authorization: `Bearer ${token}` });
