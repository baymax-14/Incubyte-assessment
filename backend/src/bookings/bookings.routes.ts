import { Router } from 'express';
import type { BookingsService } from './bookings.service.js';
import { parseId } from '../events/events.routes.js';

/** Mounted at /api, since booking lives under /events/:id and the rest under /bookings. */
export function bookingRoutes(bookings: BookingsService) {
  const router = Router();
  router.post('/events/:id/book', (req, res) => {
    res.status(201).json(bookings.book(req.user!.id, parseId(req.params.id), req.body));
  });
  router.get('/bookings/me', (req, res) => {
    res.json(bookings.listForUser(req.user!.id));
  });
  router.post('/bookings/:id/cancel', (req, res) => {
    res.json(bookings.cancel(req.user!.id, parseId(req.params.id, 'Booking')));
  });
  return router;
}
