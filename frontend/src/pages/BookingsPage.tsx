import { useState } from 'react';
import { Link } from 'react-router';
import { api } from '../lib/api';
import { useLoad } from '../lib/useLoad';
import { dateParts, formatDate, formatPrice } from '../lib/format';
import { canCancel, hasStarted } from '../lib/rules';
import type { Booking } from '../lib/types';
import { CategoryTag } from '../components/CategoryTag';
import { Modal } from '../components/Modal';
import { CardSkeleton, EmptyState, Notice } from '../components/Notice';

function StatusBadge({ booking }: { booking: Booking }) {
  if (booking.status === 'cancelled')
    return <span className="rounded-full bg-line px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-muted uppercase">Cancelled</span>;
  if (hasStarted(booking.event.startsAt))
    return <span className="rounded-full bg-ink/10 px-2.5 py-0.5 text-[11px] font-semibold tracking-wider uppercase">Past</span>;
  return <span className="rounded-full bg-[#e2f0e6] px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-ok uppercase">Confirmed</span>;
}

export function BookingsPage() {
  const { data: bookings, error, loading, setData } = useLoad(api.myBookings, []);
  const [toCancel, setToCancel] = useState<Booking | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function confirmCancel() {
    if (!toCancel) return;
    setBusy(true);
    setCancelError(null);
    try {
      const updated = await api.cancelBooking(toCancel.id);
      setData((list) => list?.map((b) => (b.id === updated.id ? updated : b)) ?? null);
      setToCancel(null);
    } catch (err) {
      setCancelError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-8">
      <header>
        <p className="font-mono text-xs tracking-[0.25em] text-accent uppercase">Your tickets</p>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">My bookings</h1>
      </header>

      {error && <Notice>{error}</Notice>}
      {loading && !bookings && <CardSkeleton />}
      {bookings?.length === 0 && (
        <EmptyState title="No bookings yet">
          <Link to="/" className="font-semibold text-ink underline underline-offset-4">Find something to go to</Link>
        </EmptyState>
      )}

      <ul className="grid gap-4">
        {bookings?.map((b) => {
          const { day, month } = dateParts(b.event.startsAt);
          const dim = b.status === 'cancelled';
          return (
            <li key={b.id} className={`flex overflow-hidden rounded-2xl border border-line bg-card ${dim ? 'opacity-60' : ''}`}>
              <div className="flex w-20 shrink-0 flex-col items-center justify-center bg-paper/60 py-4 leading-none sm:w-24">
                <span className={`text-3xl font-extrabold ${dim ? 'line-through' : ''}`}>{day}</span>
                <span className="mt-1 font-mono text-xs tracking-[0.2em] text-accent">{month}</span>
              </div>
              <div className="perforation w-3 shrink-0" aria-hidden />
              <div className="flex min-w-0 flex-1 flex-col gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <CategoryTag category={b.event.category} />
                    <StatusBadge booking={b} />
                  </div>
                  <h2 className="truncate text-lg font-bold">{b.event.name}</h2>
                  <p className="text-sm text-muted">
                    {b.event.venue} · {formatDate(b.event.startsAt)}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Booked {formatDate(b.bookedAt)}
                    {b.cancelledAt && ` · Cancelled ${formatDate(b.cancelledAt)}`}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <div className="text-right">
                    <div className="font-mono text-lg font-semibold">{formatPrice(b.totalPrice)}</div>
                    <div className="text-xs text-muted">
                      {b.tickets} ticket{b.tickets > 1 ? 's' : ''}
                    </div>
                  </div>
                  {canCancel(b) && (
                    <button type="button" className="btn-danger py-1.5" onClick={() => (setCancelError(null), setToCancel(b))}>
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {toCancel && (
        <Modal title="Cancel this booking?" onClose={() => setToCancel(null)}>
          <p className="text-sm text-muted">
            {toCancel.tickets} ticket{toCancel.tickets > 1 ? 's' : ''} for <strong className="text-ink">{toCancel.event.name}</strong> will be
            released. This can't be undone.
          </p>
          {cancelError && <div className="mt-4"><Notice>{cancelError}</Notice></div>}
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" className="btn-ghost" onClick={() => setToCancel(null)}>Keep booking</button>
            <button type="button" className="btn-accent" disabled={busy} onClick={confirmCancel}>
              {busy ? 'Cancelling…' : 'Cancel booking'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
