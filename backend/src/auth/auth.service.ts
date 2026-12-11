import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import type { DB } from '../db.js';
import { AppError, validate } from '../http/errors.js';

export type Role = 'user' | 'admin';
export interface PublicUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

const email = z.string().trim().toLowerCase().pipe(z.email('must be a valid email'));
const registerSchema = z.object({
  name: z.string().trim().min(1, 'is required').max(100),
  email,
  password: z.string().min(8, 'must be at least 8 characters').max(128),
});
const loginSchema = z.object({ email, password: z.string().min(1, 'is required') });

const TOKEN_TTL = '1h';
// Failed logins per address and email: after 5, that pair waits until 15 minutes after its first failure.
const MAX_FAILURES = 5;
const LOCK_MS = 15 * 60_000;
// Checked against when the email is unknown, so both paths cost one bcrypt compare and take the same time.
const DUMMY_HASH = bcrypt.hashSync('no-such-user', 10);

export class AuthService {
  constructor(
    private readonly db: DB,
    private readonly jwtSecret: string,
    private readonly now: () => Date,
  ) {}

  // shortcut: kept in memory, so it resets on restart and isn't shared between server processes; move to the database if the API ever runs as several processes.
  private readonly failures = new Map<string, { count: number; first: number }>();

  register(input: unknown) {
    const { name, email, password } = validate(registerSchema, input);
    if (this.db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) {
      throw new AppError(409, 'EMAIL_TAKEN', 'An account with this email already exists');
    }
    const hash = bcrypt.hashSync(password, 10);
    // Role is always "user" here: admins are only created by the seed script.
    const { lastInsertRowid } = this.db
      .prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)')
      .run(name, email, hash);
    return this.session({ id: Number(lastInsertRowid), name, email, role: 'user' });
  }

  login(input: unknown, ip = '') {
    const { email, password } = validate(loginSchema, input);
    const key = `${ip} ${email}`;
    const now = this.now().getTime();
    const failed = this.failures.get(key);
    if (failed && now - failed.first >= LOCK_MS) this.failures.delete(key);
    else if (failed && failed.count >= MAX_FAILURES) {
      throw new AppError(429, 'TOO_MANY_ATTEMPTS', 'Too many failed attempts. Please try again in 15 minutes.');
    }
    const row = this.db
      .prepare('SELECT id, name, email, role, password_hash AS hash FROM users WHERE email = ?')
      .get(email) as (PublicUser & { hash: string }) | undefined;
    // Same error and same work for unknown email and wrong password, so accounts can't be enumerated.
    const passwordOk = bcrypt.compareSync(password, row?.hash ?? DUMMY_HASH);
    if (!row || !passwordOk) {
      this.recordFailure(key, now);
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
    }
    this.failures.delete(key);
    const { hash: _hash, ...user } = row;
    return this.session(user);
  }

  private recordFailure(key: string, now: number) {
    // drop expired entries so guessing many emails can't grow the map forever
    for (const [k, f] of this.failures) if (now - f.first >= LOCK_MS) this.failures.delete(k);
    const failed = this.failures.get(key);
    if (failed) failed.count++;
    else this.failures.set(key, { count: 1, first: now });
  }

  private session(user: PublicUser) {
    const token = jwt.sign({ role: user.role }, this.jwtSecret, { subject: String(user.id), expiresIn: TOKEN_TTL });
    return { user, token };
  }
}
