import type { Booking } from './types';

export const bookingRef = (id: number) => `BK-${String(id).padStart(6, '0')}`;

// shortcut: events have no end time, so calendars get a fixed 2-hour slot; add an end time to events to make this exact.
const DURATION_MS = 2 * 60 * 60 * 1000;

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const escape = (s: string) => s.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');

/** RFC 5545: lines over 75 octets continue on the next line after CRLF + space. Never splits a character. */
function fold(line: string) {
  const bytes = (c: string) => new TextEncoder().encode(c).length;
  const parts: string[] = [];
  let current = '';
  let size = 0;
  for (const c of line) {
    const limit = parts.length ? 74 : 75; // continuation lines start with a space
    if (size + bytes(c) > limit) {
      parts.push(current);
      current = '';
      size = 0;
    }
    current += c;
    size += bytes(c);
  }
  parts.push(current);
  return parts.join('\r\n ');
}

/** An iCalendar (RFC 5545) file for one booking, for "Add to calendar". */
export function bookingIcs(booking: Booking, now = new Date()) {
  const start = new Date(booking.event.startsAt);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Stub//Tickets//EN',
    'BEGIN:VEVENT',
    `UID:booking-${booking.id}@stub`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(new Date(start.getTime() + DURATION_MS))}`,
    `SUMMARY:${escape(booking.event.name)}`,
    `LOCATION:${escape(booking.event.venue)}`,
    `DESCRIPTION:${escape(`${booking.tickets} ticket${booking.tickets > 1 ? 's' : ''}, booking ${bookingRef(booking.id)}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ]
    .map(fold)
    .join('\r\n');
}

export function downloadIcs(booking: Booking) {
  const url = URL.createObjectURL(new Blob([bookingIcs(booking)], { type: 'text/calendar' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: `${bookingRef(booking.id)}.ics` });
  document.body.append(a);
  a.click();
  a.remove();
  // revoking straight after click() can cancel the download in Safari and Firefox
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
