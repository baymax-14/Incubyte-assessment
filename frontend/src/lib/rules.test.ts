import { describe, it, expect } from 'vitest';
import { bookingBlocker, canCancel } from './rules';
import type { Booking, Event } from './types';

const now = new Date('2027-01-01T10:00:00.000Z');
const event: Event = {
  id: 1, code: 'A', name: 'A', venue: 'V', category: 'concert',
  startsAt: '2027-02-01T10:00:00.000Z', ticketPrice: 10, seatsAvailable: 5, imageUrl: null,
};
const booking: Booking = {
  id: 1, tickets: 1, totalPrice: 10, bookedAt: now.toISOString(), status: 'confirmed', cancelledAt: null, event,
};

describe('bookingBlocker', () => {
  it('allows a future event with seats', () => expect(bookingBlocker(event, now)).toBeNull());
  it('blocks a sold-out event', () => expect(bookingBlocker({ ...event, seatsAvailable: 0 }, now)).toBe('Sold out'));
  it('blocks an event starting now', () =>
    expect(bookingBlocker({ ...event, startsAt: now.toISOString() }, now)).toBe('Event has started'));
});

describe('canCancel', () => {
  it('allows a confirmed booking for a future event', () => expect(canCancel(booking, now)).toBe(true));
  it('refuses a cancelled booking', () => expect(canCancel({ ...booking, status: 'cancelled' }, now)).toBe(false));
  it('refuses once the event has started', () =>
    expect(canCancel({ ...booking, event: { ...event, startsAt: '2026-12-31T00:00:00.000Z' } }, now)).toBe(false));
});
