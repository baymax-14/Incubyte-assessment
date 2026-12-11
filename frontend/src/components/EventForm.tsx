import { useState, type FormEvent } from 'react';
import { EventImage } from './ui';
import type { EventInput } from '../lib/api';
import { CATEGORIES, type Event } from '../lib/types';
import { toLocalInput } from '../lib/format';
import { Notice } from './Notice';

interface Props {
  event?: Event;
  onSubmit: (input: EventInput) => Promise<void>;
  onCancel: () => void;
}

/** Create/edit form. Seats are only set on create; afterwards they change through "Add seats". */
export function EventForm({ event, onSubmit, onCancel }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [imageUrl, setImageUrl] = useState(event?.imageUrl ?? '');
  const [category, setCategory] = useState(event?.category ?? 'concert');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const startsAt = new Date(String(f.get('startsAt'))).toISOString();
    // An unchanged date may be in the past (editing an event that has started); a new one may not.
    if (startsAt !== event?.startsAt && new Date(startsAt) <= new Date()) {
      setError('Pick a date and time in the future.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onSubmit({
        code: String(f.get('code')),
        name: String(f.get('name')),
        venue: String(f.get('venue')),
        category: f.get('category') as EventInput['category'],
        startsAt,
        ticketPrice: Number(f.get('ticketPrice')),
        seatsAvailable: event ? event.seatsAvailable : Number(f.get('seatsAvailable')),
        imageUrl: imageUrl.trim() || null,
      });
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor="ev-name" className="label">Name</label>
        <input id="ev-name" name="name" required defaultValue={event?.name} className="field" />
      </div>
      <div>
        <label htmlFor="ev-code" className="label">Event code</label>
        <input id="ev-code" name="code" required maxLength={30} defaultValue={event?.code} className="field uppercase tracking-wide" placeholder="CONC-001" />
      </div>
      <div>
        <label htmlFor="ev-category" className="label">Category</label>
        <select id="ev-category" name="category" required value={category} onChange={(e) => setCategory(e.target.value as typeof category)} className="field capitalize">
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="ev-venue" className="label">Venue</label>
        <input id="ev-venue" name="venue" required defaultValue={event?.venue} className="field" />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="ev-starts" className="label">Date & time</label>
        <input id="ev-starts" name="startsAt" type="datetime-local" required defaultValue={event && toLocalInput(event.startsAt)} className="field" />
      </div>
      <div>
        <label htmlFor="ev-price" className="label">Ticket price ($)</label>
        <input id="ev-price" name="ticketPrice" type="number" min="0" step="0.01" required defaultValue={event?.ticketPrice} className="field" />
      </div>
      {!event && (
        <div>
          <label htmlFor="ev-seats" className="label">Seats</label>
          <input id="ev-seats" name="seatsAvailable" type="number" min="0" step="1" required className="field" />
        </div>
      )}
      <div className="grid gap-3 sm:col-span-2 sm:grid-cols-[1fr_6rem] sm:items-end">
        <div>
          <label htmlFor="ev-image" className="label">Photo URL (optional)</label>
          <input id="ev-image" name="imageUrl" type="url" pattern="https://.*" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://…" className="field" />
          <p className="mt-1 text-xs text-muted">An https link to a landscape photo.</p>
        </div>
        <EventImage key={imageUrl} src={imageUrl.startsWith('https://') ? imageUrl : null} category={category} alt="Photo preview" className="h-16 w-24 rounded-md" />
      </div>
      {error && <div className="sm:col-span-2"><Notice>{error}</Notice></div>}
      <div className="flex justify-end gap-2 sm:col-span-2">
        <button type="button" className="btn-outline" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={busy}>
          {busy ? 'Saving…' : event ? 'Save changes' : 'Create event'}
        </button>
      </div>
    </form>
  );
}
