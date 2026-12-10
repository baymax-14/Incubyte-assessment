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
// Checked against when the email is unknown, so both paths cost one bcrypt compare and take the same time.
const DUMMY_HASH = bcrypt.hashSync('no-such-user', 10);

export class AuthService {
  constructor(
    private readonly db: DB,
    private readonly jwtSecret: string,
  ) {}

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

  login(input: unknown) {
    const { email, password } = validate(loginSchema, input);
    const row = this.db
      .prepare('SELECT id, name, email, role, password_hash AS hash FROM users WHERE email = ?')
      .get(email) as (PublicUser & { hash: string }) | undefined;
    // Same error and same work for unknown email and wrong password, so accounts can't be enumerated.
    const passwordOk = bcrypt.compareSync(password, row?.hash ?? DUMMY_HASH);
    if (!row || !passwordOk) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
    }
    const { hash: _hash, ...user } = row;
    return this.session(user);
  }

  private session(user: PublicUser) {
    const token = jwt.sign({ role: user.role }, this.jwtSecret, { subject: String(user.id), expiresIn: TOKEN_TTL });
    return { user, token };
  }
}
