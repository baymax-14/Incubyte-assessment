import { useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import { formatPrice } from '../lib/format';
import { bookingBlocker } from '../lib/rules';
import type { Booking, Event } from '../lib/types';
import { Notice } from './Notice';
import { Count } from './ui';

interface Props {
  event: Event;
  onBooked: (booking: Booking) => void;
}

/** Quantity stepper, live total and the booking call. Used in the dialog and on the event page. */
export function TicketPicker({ event, onBooked }: Props) {
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const max = event.seatsAvailable;
  const blocker = bookingBlocker(event);
  const valid = !blocker && Number.isInteger(tickets) && tickets >= 1 && tickets <= max;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid) return;
    setBusy(true);
    setError(null);
    try {
      onBooked(await api.book(event.id, tickets));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-5">
      <div>
        <label htmlFor={`tickets-${event.id}`} className="label">
          Tickets
        </label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn-outline h-10 w-10 p-0 text-lg"
            aria-label="One fewer ticket"
            disabled={!!blocker || tickets <= 1}
            onClick={() => setTickets(tickets - 1)}
          >
            <StepIcon />
          </button>
          <input
            id={`tickets-${event.id}`}
            type="number"
            inputMode="numeric"
            min={1}
            max={max}
            step={1}
            disabled={!!blocker}
            value={Number.isNaN(tickets) ? '' : tickets}
            onChange={(e) => setTickets(e.target.valueAsNumber)}
            className="field w-20 text-center text-lg tabular-nums"
          />
          <button
            type="button"
            className="btn-outline h-10 w-10 p-0 text-lg"
            aria-label="One more ticket"
            disabled={!!blocker || tickets >= max}
            onClick={() => setTickets(tickets + 1)}
          >
            <StepIcon plus />
          </button>
          <span className="text-sm text-muted">{blocker ?? <Count value={max} suffix=" available" />}</span>
        </div>
        {!blocker && !valid && <p className="mt-2 text-sm text-danger">Choose a whole number from 1 to {max}.</p>}
      </div>

      <dl className="grid gap-1 border-t border-line pt-4 text-sm">
        <div className="flex justify-between text-muted">
          <dt>{valid ? tickets : '–'} × {formatPrice(event.ticketPrice)}</dt>
        </div>
        <div className="flex items-end justify-between">
          <dt className="font-semibold">Total</dt>
          <dd className="font-display text-2xl tabular-nums">{valid ? formatPrice(tickets * event.ticketPrice) : '–'}</dd>
        </div>
      </dl>
      {error && <Notice>{error}</Notice>}
      <button type="submit" className="btn-primary py-3" disabled={!valid || busy}>
        {busy ? 'Booking…' : 'Confirm booking'}
      </button>
      <p className="text-center text-xs text-muted">You can cancel from My bookings any time before the event starts.</p>
    </form>
  );
}

function StepIcon({ plus = false }: { plus?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
      <path d={plus ? 'M3 8h10M8 3v10' : 'M3 8h10'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
