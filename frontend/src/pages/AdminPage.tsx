import { useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import { useLoad } from '../lib/useLoad';
import { formatDate, formatPrice } from '../lib/format';
import type { Event } from '../lib/types';
import { CategoryTag } from '../components/CategoryTag';
import { EventForm } from '../components/EventForm';
import { Modal } from '../components/Modal';
import { CardSkeleton, EmptyState, Notice } from '../components/Notice';

type Dialog = { kind: 'create' } | { kind: 'edit' | 'seats' | 'delete'; event: Event } | null;

export function AdminPage() {
  const { data: events, error, loading, reload } = useLoad(api.listEvents, []);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [flash, setFlash] = useState<string | null>(null);

  const done = (message: string) => {
    setDialog(null);
    setFlash(message);
    reload();
  };

  return (
    <div className="grid gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.25em] text-accent uppercase">Admin</p>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Manage events</h1>
        </div>
        <button type="button" className="btn-accent" onClick={() => setDialog({ kind: 'create' })}>
          + New event
        </button>
      </header>

      {flash && <Notice kind="success">{flash}</Notice>}
      {error && <Notice>{error}</Notice>}
      {loading && !events && <CardSkeleton />}
      {events?.length === 0 && <EmptyState title="No upcoming events">Create the first one.</EmptyState>}

      {!!events?.length && (
        <div className="overflow-x-auto rounded-2xl border border-line bg-card">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead className="border-b border-line text-xs tracking-wider text-muted uppercase">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Event</th>
                <th scope="col" className="px-4 py-3 font-semibold">When</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">Price</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">Seats</th>
                <th scope="col" className="px-4 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {events.map((e) => (
                <tr key={e.id} className="hover:bg-paper/50">
                  <td className="px-4 py-3">
                    <div className="font-semibold">{e.name}</div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-muted">
                      <span className="font-mono whitespace-nowrap">{e.code}</span> · {e.venue} · <CategoryTag category={e.category} />
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-muted">{formatDate(e.startsAt)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatPrice(e.ticketPrice)}</td>
                  <td className={`px-4 py-3 text-right font-mono ${e.seatsAvailable === 0 ? 'text-accent' : ''}`}>{e.seatsAvailable}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <button type="button" className="btn-ghost px-3 py-1" onClick={() => setDialog({ kind: 'seats', event: e })} aria-label={`Add seats to ${e.name}`}>
                        + Seats
                      </button>
                      <button type="button" className="btn-ghost px-3 py-1" onClick={() => setDialog({ kind: 'edit', event: e })} aria-label={`Edit ${e.name}`}>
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
    </div>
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
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-accent" disabled={busy}>{busy ? 'Adding…' : 'Add seats'}</button>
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
        <button type="button" className="btn-ghost" onClick={onClose}>Keep event</button>
        <button type="button" className="btn-accent" disabled={busy} onClick={confirm}>{busy ? 'Deleting…' : 'Delete event'}</button>
      </div>
    </Modal>
  );
}
