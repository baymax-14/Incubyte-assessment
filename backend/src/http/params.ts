import { AppError } from './errors.js';

/** Route ids that aren't positive integers can't match a row, so they are a plain 404. */
export function parseId(raw: unknown, what: 'Event' | 'Booking' = 'Event'): number {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) throw new AppError(404, `${what.toUpperCase()}_NOT_FOUND`, `${what} not found`);
  return id;
}
