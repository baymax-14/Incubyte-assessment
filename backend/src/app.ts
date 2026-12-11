import express from 'express';
import cors from 'cors';
import type { DB } from './db.js';
import { AppError, errorHandler } from './http/errors.js';
import { AuthService } from './auth/auth.service.js';
import { authRoutes } from './auth/auth.routes.js';
import { requireAuth } from './http/auth.middleware.js';
import { EventsService } from './events/events.service.js';
import { eventRoutes } from './events/events.routes.js';
import { BookingsService } from './bookings/bookings.service.js';
import { bookingRoutes } from './bookings/bookings.routes.js';

export interface AppDeps {
  db: DB;
  jwtSecret: string;
  /** Injected clock so time-based rules (past events, cancellation) are testable. */
  now: () => Date;
  corsOrigin?: string;
}

export function createApp({ db, jwtSecret, now, corsOrigin }: AppDeps) {
  const app = express();
  app.use(cors(corsOrigin ? { origin: corsOrigin } : undefined));
  app.use(express.json());

  app.use('/api/auth', authRoutes(new AuthService(db, jwtSecret, now)));

  // Everything below requires a valid token.
  app.use('/api', requireAuth(jwtSecret, db));
  const events = new EventsService(db, now);
  app.use('/api/events', eventRoutes(events));
  app.use('/api', bookingRoutes(new BookingsService(db, events, now)));

  app.use('/api', () => {
    throw new AppError(404, 'NOT_FOUND', 'Route not found');
  });
  app.use(errorHandler);
  return app;
}
