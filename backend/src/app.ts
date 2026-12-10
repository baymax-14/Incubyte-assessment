import express from 'express';
import cors from 'cors';
import type { DB } from './db.js';
import { errorHandler } from './http/errors.js';
import { AuthService } from './auth/auth.service.js';
import { authRoutes } from './auth/auth.routes.js';

export interface AppDeps {
  db: DB;
  jwtSecret: string;
  /** Injected clock so time-based rules (past events, cancellation) are testable. */
  now: () => Date;
  corsOrigin?: string;
}

export function createApp({ db, jwtSecret, corsOrigin }: AppDeps) {
  const app = express();
  app.use(cors(corsOrigin ? { origin: corsOrigin } : undefined));
  app.use(express.json());

  app.use('/api/auth', authRoutes(new AuthService(db, jwtSecret)));

  app.use(errorHandler);
  return app;
}
