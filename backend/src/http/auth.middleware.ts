import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from './errors.js';
import type { Role } from '../auth/auth.service.js';

export interface AuthUser {
  id: number;
  role: Role;
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthUser;
  }
}

/** Verifies the Bearer token and attaches { id, role } to req.user. */
export function requireAuth(jwtSecret: string): RequestHandler {
  return (req, _res, next) => {
    const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
    if (!token) throw new AppError(401, 'UNAUTHENTICATED', 'Log in to continue');
    try {
      const payload = jwt.verify(token, jwtSecret) as jwt.JwtPayload;
      req.user = { id: Number(payload.sub), role: payload.role };
    } catch {
      throw new AppError(401, 'UNAUTHENTICATED', 'Your session is invalid or has expired, please log in again');
    }
    next();
  };
}

export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (req.user?.role !== 'admin') throw new AppError(403, 'FORBIDDEN', 'Only admins can do this');
  next();
};
