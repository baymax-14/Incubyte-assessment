import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from './errors.js';
import type { Role } from '../auth/auth.service.js';
import type { DB } from '../db.js';

export interface AuthUser {
  id: number;
  role: Role;
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthUser;
  }
}

const expired = () => new AppError(401, 'UNAUTHENTICATED', 'Your session is invalid or has expired, please log in again');

/**
 * Verifies the Bearer token and attaches { id, role } to req.user. The user is looked up on every
 * request: a token can outlive its user (e.g. a reset database), and the role must be the current one.
 */
export function requireAuth(jwtSecret: string, db: DB): RequestHandler {
  const findUser = db.prepare('SELECT role FROM users WHERE id = ?');
  return (req, _res, next) => {
    const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
    if (!token) throw new AppError(401, 'UNAUTHENTICATED', 'Log in to continue');
    let id: number;
    try {
      id = Number((jwt.verify(token, jwtSecret) as jwt.JwtPayload).sub);
    } catch {
      throw expired();
    }
    const user = findUser.get(id) as { role: Role } | undefined;
    if (!user) throw expired();
    req.user = { id, role: user.role };
    next();
  };
}

export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (req.user?.role !== 'admin') throw new AppError(403, 'FORBIDDEN', 'Only admins can do this');
  next();
};
