import { describe, it, expect } from 'vitest';
import { bookingIcs, bookingRef } from './ics';
import type { Booking } from './types';

const booking: Booking = {
  id: 42,
  tickets: 2,
  totalPrice: 51,
  bookedAt: '2026-12-01T10:00:00.000Z',
  status: 'confirmed',
  cancelledAt: null,
  event: {
    id: 7,
    code: 'JAZZ-1',
    name: 'Jazz, Blues; and More',
    venue: 'Blue Hall\\Annex',
    category: 'concert',
    startsAt: '2027-02-01T20:30:00.000Z',
    imageUrl: null,
  },
};

describe('bookingRef', () => {
  it('pads the booking id', () => expect(bookingRef(42)).toBe('BK-000042'));
});

describe('bookingIcs', () => {
  const ics = bookingIcs(booking, new Date('2026-12-10T08:00:00.000Z'));
  const lines = ics.split('\r\n');

  it('is a calendar with one event, using CRLF line endings', () => {
    expect(lines[0]).toBe('BEGIN:VCALENDAR');
    expect(lines).toContain('BEGIN:VEVENT');
    expect(lines.at(-2)).toBe('END:VCALENDAR');
  });

  it('starts at the event time and lasts two hours, in UTC', () => {
    expect(lines).toContain('DTSTART:20270201T203000Z');
    expect(lines).toContain('DTEND:20270201T223000Z');
    expect(lines).toContain('DTSTAMP:20261210T080000Z');
  });

  it('escapes commas, semicolons and backslashes', () => {
    expect(lines).toContain('SUMMARY:Jazz\\, Blues\\; and More');
    expect(lines).toContain('LOCATION:Blue Hall\\\\Annex');
  });

  it('describes the booking', () => {
    expect(lines).toContain('DESCRIPTION:2 tickets\\, booking BK-000042');
    expect(lines).toContain('UID:booking-42@stub');
  });

  it('folds lines longer than 75 octets', () => {
    const ics = bookingIcs({ ...booking, event: { ...booking.event, name: 'A'.repeat(120) } }, new Date('2026-12-10T10:00:00Z'));
    const lines = ics.split('\r\n');
    expect(lines.every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true);
    expect(ics).toContain(`SUMMARY:${'A'.repeat(67)}\r\n ${'A'.repeat(53)}`);
  });
});
