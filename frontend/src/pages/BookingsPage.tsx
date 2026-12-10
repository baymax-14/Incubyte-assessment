import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../lib/api';
import { useLoad } from '../lib/useLoad';
import { formatDate, formatPrice } from '../lib/format';
import { bookingRef, downloadIcs } from '../lib/ics';
import { canCancel, hasStarted } from '../lib/rules';
import type { Booking } from '../lib/types';
import { Container } from '../components/Layout';
import { Modal } from '../components/Modal';
import { ActiveUnderline, DateBlock, EventImage, categoryLabel } from '../components/ui';
import { CardSkeleton, EmptyState, Notice } from '../components/Notice';

type Tab = 'upcoming' | 'past' | 'cancelled';

function tabOf(b: Booking): Tab {
  if (b.status === 'cancelled') return 'cancelled';
  return hasStarted(b.event.startsAt) ? 'past' : 'upcoming';
}

const STATUS: Record<Tab, { label: string; style: string }> = {
  upcoming: { label: 'Confirmed', style: 'border-ok/40 text-ok' },
  past: { label: 'Past', style: 'text-muted' },
  cancelled: { label: 'Cancelled', style: 'text-muted' },
};

const EMPTY: Record<Tab, string> = {
  upcoming: 'Nothing coming up',
  past: 'No past events yet',
  cancelled: 'No cancelled bookings',
};

export function BookingsPage() {
  const { data: bookings, error, loading, setData } = useLoad(api.myBookings, []);
  const [tab, setTab] = useState<Tab>('upcoming');
  const [toCancel, setToCancel] = useState<Booking | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);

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

  const counts = { upcoming: 0, past: 0, cancelled: 0 };
  bookings?.forEach((b) => counts[tabOf(b)]++);
  const shown = bookings?.filter((b) => tabOf(b) === tab) ?? [];

  return (
    <Container className="grid gap-8 py-12 md:py-16">
      <h1 className="headline text-6xl md:text-7xl">My bookings</h1>

      {error && <Notice>{error}</Notice>}
      {loading && !bookings && <CardSkeleton />}

      {bookings?.length === 0 && (
        <EmptyState title="No bookings yet">
          <Link to="/" className="font-semibold text-ink underline underline-offset-4">
            Find something to go to
          </Link>
        </EmptyState>
      )}

      {!!bookings?.length && (
        <>
          <div ref={tabsRef} role="tablist" aria-label="Bookings" className="relative flex gap-6 border-b border-line">
            {(['upcoming', 'past', 'cancelled'] as const).map((t) => (
              <button
                key={t}
                id={`tab-${t}`}
                type="button"
                role="tab"
                aria-selected={tab === t}
                aria-controls="bookings-panel"
                onClick={() => setTab(t)}
                className={`-mb-px border-b-2 pb-2 text-sm font-semibold capitalize transition-colors ${
                  tab === t ? 'border-transparent text-ink' : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                {t} <span className="font-normal text-muted">({counts[t]})</span>
              </button>
            ))}
            <ActiveUnderline container={tabsRef} active={tab} className="-bottom-px" />
          </div>

          {shown.length === 0 ? (
            <EmptyState title={EMPTY[tab]} />
          ) : (
            <ul key={tab} id="bookings-panel" className="animate-fade-in divide-y divide-line" role="tabpanel" aria-labelledby={`tab-${tab}`}>
              {shown.map((b) => {
                const status = STATUS[tabOf(b)];
                return (
                  <li key={b.id} className={`grid grid-cols-[auto_1fr] gap-4 py-6 sm:grid-cols-[auto_7rem_1fr_auto] sm:items-center ${tabOf(b) === 'cancelled' ? 'opacity-60' : ''}`}>
                    <DateBlock iso={b.event.startsAt} />
                    <EventImage src={b.event.imageUrl} category={b.event.category} className="hidden h-24 w-28 rounded-md sm:block" />
                    <div className="min-w-0">
                      <div className="mb-1.5 flex flex-wrap gap-1.5">
                        <span className="pill">{categoryLabel(b.event.category)}</span>
                        <span className={`pill ${status.style}`}>{status.label}</span>
                      </div>
                      <h2 className="headline truncate text-2xl md:text-3xl">
                        <Link to={`/events/${b.event.id}`} className="hover:underline hover:underline-offset-4">
                          {b.event.name}
                        </Link>
                      </h2>
                      <p className="text-sm text-muted">
                        {b.event.venue}, {formatDate(b.event.startsAt)}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        {bookingRef(b.id)}, booked {formatDate(b.bookedAt)}
                        {b.cancelledAt && `, cancelled ${formatDate(b.cancelledAt)}`}
                      </p>
                    </div>
                    <div className="col-span-2 flex items-center justify-between gap-4 sm:col-span-1 sm:flex-col sm:items-end">
                      <div className="sm:text-right">
                        <div className="font-display text-2xl tabular-nums">{formatPrice(b.totalPrice)}</div>
                        <div className="text-xs text-muted">
                          {b.tickets} ticket{b.tickets > 1 ? 's' : ''}
                        </div>
                      </div>
                      {canCancel(b) && (
                        <div className="flex gap-2">
                          <button type="button" className="btn-outline py-1.5" onClick={() => downloadIcs(b)} aria-label={`Add ${b.event.name} to calendar`}>
                            Add to calendar
                          </button>
                          <button type="button" className="btn-danger py-1.5" onClick={() => (setCancelError(null), setToCancel(b))}>
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}

      {toCancel && (
        <Modal title="Cancel this booking?" onClose={() => setToCancel(null)}>
          <p className="text-sm text-muted">
            {toCancel.tickets} ticket{toCancel.tickets > 1 ? 's' : ''} for <strong className="text-ink">{toCancel.event.name}</strong> will be
            released. This can't be undone.
          </p>
          {cancelError && (
            <div className="mt-4">
              <Notice>{cancelError}</Notice>
            </div>
          )}
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" className="btn-outline" onClick={() => setToCancel(null)}>
              Keep booking
            </button>
            <button type="button" className="btn bg-danger text-white hover:bg-danger/85" disabled={busy} onClick={confirmCancel}>
              {busy ? 'Cancelling…' : 'Cancel booking'}
            </button>
          </div>
        </Modal>
      )}
    </Container>
  );
}
