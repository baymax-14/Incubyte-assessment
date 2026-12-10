import { Router } from 'express';
import type { EventsService } from './events.service.js';
import { requireAdmin } from '../http/auth.middleware.js';
import { AppError } from '../http/errors.js';

/** Route ids that aren't positive integers can't match an event. */
export function parseId(raw: unknown, what = 'Event'): number {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) throw new AppError(404, `${what.toUpperCase()}_NOT_FOUND`, `${what} not found`);
  return id;
}

export function eventRoutes(events: EventsService) {
  const router = Router();
  router.get('/', (_req, res) => {
    res.json(events.listUpcoming());
  });
  router.get('/search', (req, res) => {
    res.json(events.search(req.query));
  });
  router.post('/', requireAdmin, (req, res) => {
    res.status(201).json(events.create(req.body));
  });
  router.post('/:id/add-seats', requireAdmin, (req, res) => {
    res.json(events.addSeats(parseId(req.params.id), req.body));
  });
  router.put('/:id', requireAdmin, (req, res) => {
    res.json(events.update(parseId(req.params.id), req.body));
  });
  router.delete('/:id', requireAdmin, (req, res) => {
    events.delete(parseId(req.params.id));
    res.status(204).end();
  });
  return router;
}
