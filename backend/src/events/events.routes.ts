import { Router } from 'express';
import type { EventsService } from './events.service.js';
import { requireAdmin } from '../http/auth.middleware.js';
import { parseId } from '../http/params.js';

export function eventRoutes(events: EventsService) {
  const router = Router();
  router.get('/', (_req, res) => {
    res.json(events.listUpcoming());
  });
  router.get('/search', (req, res) => {
    res.json(events.search(req.query));
  });
  // Fixed paths come before /:id so they aren't read as ids.
  router.get('/stats', requireAdmin, (_req, res) => {
    res.json(events.stats());
  });
  router.get('/:id', (req, res) => {
    res.json(events.get(parseId(req.params.id)));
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
