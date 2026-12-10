import { useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import { useLoad } from '../lib/useLoad';
import { formatDate, formatPrice } from '../lib/format';
import type { Event } from '../lib/types';
import { Container } from '../components/Layout';
import { EventForm } from '../components/EventForm';
import { Modal } from '../components/Modal';
import { EventImage, categoryLabel } from '../components/ui';
import { CardSkeleton, EmptyState, Notice } from '../components/Notice';

type Dialog = { kind: 'create' } | { kind: 'edit' | 'seats' | 'delete'; event: Event } | null;

export function AdminPage() {
  const { data: events, error, loading, reload: reloadEvents } = useLoad(api.listEvents, []);
  const { data: stats, reload: reloadStats } = useLoad(api.stats, []);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [flash, setFlash] = useState<string | null>(null);

  const done = (message: string) => {
    setDialog(null);
    setFlash(message);
    reloadEvents();
    reloadStats();
  };

  return (
    <Container className="grid gap-8 py-12 md:py-16">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="headline text-6xl md:text-7xl">Manage events</h1>
        <button type="button" className="btn-primary" onClick={() => setDialog({ kind: 'create' })}>
          New event
        </button>
      </header>

      {/* Always drawn, with a dash until the numbers arrive, so the table below doesn't jump. */}
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line lg:grid-cols-4">
        {[
          ['Upcoming events', stats && String(stats.upcomingEvents)],
          ['Tickets sold', stats && String(stats.ticketsSold)],
          ['Active bookings', stats && String(stats.confirmedBookings)],
          ['Revenue', stats && formatPrice(stats.revenue)],
        ].map(([label, value]) => (
          <div key={label} className="bg-surface p-5">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className={`mt-1 font-display text-4xl tabular-nums ${value ? '' : 'text-muted'}`}>{value ?? '–'}</dd>
          </div>
        ))}
      </dl>

      {flash && <Notice kind="success">{flash}</Notice>}
      {error && <Notice>{error}</Notice>}
      {loading && !events && <CardSkeleton />}
      {events?.length === 0 && <EmptyState title="No upcoming events">Create the first one.</EmptyState>}

      {!!events?.length && (
        <div className="overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full min-w-[52rem] text-left text-sm">
            <thead className="border-b border-line text-xs text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Event</th>
                <th scope="col" className="px-4 py-3 font-semibold">When</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">Price</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">Sold</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold whitespace-nowrap">Seats left</th>
                <th scope="col" className="px-4 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {events.map((e) => (
                <tr key={e.id} className="hover:bg-paper">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <EventImage src={e.imageUrl} category={e.category} className="h-12 w-16 shrink-0 rounded" />
                      <div>
                        <div className="font-semibold">{e.name}</div>
                        <div className="mt-0.5 text-xs text-muted">
                          <span className="whitespace-nowrap">{e.code}</span>, {e.venue}, {categoryLabel(e.category)}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-muted">{formatDate(e.startsAt)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{formatPrice(e.ticketPrice)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{stats ? (stats.soldByEvent[e.id] ?? 0) : '–'}</td>
                  <td className={`px-4 py-3 text-right tabular-nums ${e.seatsAvailable === 0 ? 'font-semibold text-danger' : ''}`}>
                    {e.seatsAvailable}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <button type="button" className="btn-outline px-3 py-1" onClick={() => setDialog({ kind: 'seats', event: e })} aria-label={`Add seats to ${e.name}`}>
                        Add seats
                      </button>
                      <button type="button" className="btn-outline px-3 py-1" onClick={() => setDialog({ kind: 'edit', event: e })} aria-label={`Edit ${e.name}`}>
                        Edit
                      </button>
                      <button type="button" className="btn-danger px-3 py-1" onClick={() => setDialog({ kind: 'delete', event: e })} aria-label={`Delete ${e.name}`}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {dialog?.kind === 'create' && (
        <Modal title="New event" onClose={() => setDialog(null)}>
          <EventForm
            onCancel={() => setDialog(null)}
            onSubmit={async (input) => {
              const created = await api.createEvent(input);
              done(`Created ${created.name}.`);
            }}
          />
        </Modal>
      )}
      {dialog?.kind === 'edit' && (
        <Modal title={`Edit ${dialog.event.name}`} onClose={() => setDialog(null)}>
          <EventForm
            event={dialog.event}
            onCancel={() => setDialog(null)}
            onSubmit={async ({ seatsAvailable: _seats, ...changes }) => {
              const updated = await api.updateEvent(dialog.event.id, changes);
              done(`Saved ${updated.name}.`);
            }}
          />
        </Modal>
      )}
      {dialog?.kind === 'seats' && <AddSeatsDialog event={dialog.event} onClose={() => setDialog(null)} onDone={done} />}
      {dialog?.kind === 'delete' && <DeleteDialog event={dialog.event} onClose={() => setDialog(null)} onDone={done} />}
    </Container>
  );
}

interface ActionProps {
  event: Event;
  onClose: () => void;
  onDone: (message: string) => void;
}

function AddSeatsDialog({ event, onClose, onDone }: ActionProps) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const seats = Number(new FormData(e.currentTarget).get('seats'));
    setBusy(true);
    try {
      const updated = await api.addSeats(event.id, seats);
      onDone(`${event.name} now has ${updated.seatsAvailable} seats.`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <Modal title={`Add seats to ${event.name}`} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-4">
        <p className="text-sm text-muted">Currently {event.seatsAvailable} seats available.</p>
        <div>
          <label htmlFor="seats" className="label">Seats to add</label>
          <input id="seats" name="seats" type="number" min="1" step="1" required autoFocus className="field" />
        </div>
        {error && <Notice>{error}</Notice>}
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={busy}>{busy ? 'Adding…' : 'Add seats'}</button>
        </div>
      </form>
    </Modal>
  );
}

function DeleteDialog({ event, onClose, onDone }: ActionProps) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function confirm() {
    setBusy(true);
    try {
      await api.deleteEvent(event.id);
      onDone(`Deleted ${event.name}.`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <Modal title="Delete this event?" onClose={onClose}>
      <p className="text-sm text-muted">
        <strong className="text-ink">{event.name}</strong> will be removed. Events with confirmed bookings can't be deleted.
      </p>
      {error && <div className="mt-4"><Notice>{error}</Notice></div>}
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" className="btn-outline" onClick={onClose}>Keep event</button>
        <button type="button" className="btn bg-danger text-white hover:bg-danger/85" disabled={busy} onClick={confirm}>
          {busy ? 'Deleting…' : 'Delete event'}
        </button>
      </div>
    </Modal>
  );
}
