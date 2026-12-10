import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { api } from '../lib/api';
import { formatDate, formatPrice } from '../lib/format';
import type { Booking, Event } from '../lib/types';
import { Modal } from './Modal';
import { Notice } from './Notice';

interface Props {
  event: Event;
  onClose: () => void;
  onBooked: (booking: Booking) => void;
}

export function BookDialog({ event, onClose, onBooked }: Props) {
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(null);
  const max = event.seatsAvailable;
  const valid = Number.isInteger(tickets) && tickets >= 1 && tickets <= max;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid) return;
    setBusy(true);
    setError(null);
    try {
      const result = await api.book(event.id, tickets);
      setBooking(result);
      onBooked(result);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (booking) {
    return (
      <Modal title="You're going!" onClose={onClose}>
        <Notice kind="success">
          {booking.tickets} ticket{booking.tickets > 1 ? 's' : ''} booked for {event.name}. Total {formatPrice(booking.totalPrice)}.
        </Notice>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Keep browsing</button>
          <Link to="/bookings" className="btn-primary">View my bookings</Link>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title={`Book ${event.name}`} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-5">
        <p className="text-sm text-muted">
          {event.venue} · {formatDate(event.startsAt)}
        </p>
        <div>
          <label htmlFor="tickets" className="label">Tickets</label>
          <div className="flex items-center gap-2">
            <button type="button" className="btn-ghost h-10 w-10 p-0 text-lg" aria-label="One fewer ticket" disabled={tickets <= 1} onClick={() => setTickets(tickets - 1)}>
              −
            </button>
            <input
              id="tickets"
              type="number"
              inputMode="numeric"
              min={1}
              max={max}
              step={1}
              value={Number.isNaN(tickets) ? '' : tickets}
              onChange={(e) => setTickets(e.target.valueAsNumber)}
              className="field w-20 text-center font-mono text-lg"
            />
            <button type="button" className="btn-ghost h-10 w-10 p-0 text-lg" aria-label="One more ticket" disabled={tickets >= max} onClick={() => setTickets(tickets + 1)}>
              +
            </button>
            <span className="text-sm text-muted">of {max} available</span>
          </div>
          {!valid && <p className="mt-2 text-sm text-accent-dark">Choose a whole number from 1 to {max}.</p>}
        </div>
        <div className="flex items-end justify-between border-t border-dashed border-line pt-4">
          <span className="text-sm text-muted">
            {valid ? tickets : '–'} × {formatPrice(event.ticketPrice)}
          </span>
          <span className="font-mono text-2xl font-semibold">{valid ? formatPrice(tickets * event.ticketPrice) : '–'}</span>
        </div>
        {error && <Notice>{error}</Notice>}
        <button type="submit" className="btn-accent py-2.5" disabled={!valid || busy}>
          {busy ? 'Booking…' : 'Confirm booking'}
        </button>
      </form>
    </Modal>
  );
}
