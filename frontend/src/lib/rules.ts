import type { Booking, Event } from './types';

export const hasStarted = (startsAt: string, now = new Date()) => new Date(startsAt) <= now;

/** Why an event can't be booked right now, or null if it can. Mirrors the server rules. */
export function bookingBlocker(event: Event, now = new Date()): string | null {
  if (hasStarted(event.startsAt, now)) return 'Event has started';
  if (event.seatsAvailable === 0) return 'Sold out';
  return null;
}

export const canCancel = (booking: Booking, now = new Date()) =>
  booking.status === 'confirmed' && !hasStarted(booking.event.startsAt, now);
