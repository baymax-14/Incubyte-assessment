import { Link } from 'react-router';
import { bookingRef, downloadIcs } from '../lib/ics';
import { formatDate, formatPrice } from '../lib/format';
import type { Booking } from '../lib/types';
import { EventImage } from './ui';

/** Confirmation shown after booking, drawn as the ticket itself. */
export function BookingTicket({ booking, onClose }: { booking: Booking; onClose?: () => void }) {
  const { event } = booking;
  const plural = booking.tickets > 1 ? 's' : '';
  return (
    <div className="grid gap-5">
      <p role="status" className="font-semibold text-ok">
        {booking.tickets} ticket{plural} booked for {event.name}.
      </p>
      {/* the ticket "prints" out of a slot, then the reference is stamped on */}
      <div className="animate-ticket-print overflow-hidden rounded-lg border border-outline bg-surface">
        <EventImage src={event.imageUrl} category={event.category} className="h-28 w-full" />
        <div className="grid gap-3 p-4">
          <h3 className="headline text-2xl">{event.name}</h3>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <div>
              <dt className="text-muted">When</dt>
              <dd className="font-medium">{formatDate(event.startsAt)}</dd>
            </div>
            <div>
              <dt className="text-muted">Where</dt>
              <dd className="font-medium">{event.venue}</dd>
            </div>
            <div>
              <dt className="text-muted">Tickets</dt>
              <dd className="font-medium">{booking.tickets}</dd>
            </div>
            <div>
              <dt className="text-muted">Paid</dt>
              <dd className="font-medium">{formatPrice(booking.totalPrice)}</dd>
            </div>
          </dl>
        </div>
        <div className="flex items-center justify-between border-t border-dashed border-outline px-4 py-3">
          <span className="text-xs text-muted">Booking reference</span>
          <span className="animate-stamp inline-block font-display text-lg tracking-wider">{bookingRef(booking.id)}</span>
        </div>
      </div>
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" className="btn-outline" onClick={() => downloadIcs(booking)}>
          Add to calendar
        </button>
        {onClose && (
          <button type="button" className="btn-outline" onClick={onClose}>
            Keep browsing
          </button>
        )}
        <Link to="/bookings" className="btn-primary">
          View my bookings
        </Link>
      </div>
    </div>
  );
}
