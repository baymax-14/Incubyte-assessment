import type { Event } from '../lib/types';
import { dateParts, formatPrice } from '../lib/format';
import { bookingBlocker } from '../lib/rules';
import { CategoryTag } from './CategoryTag';

interface Props {
  event: Event;
  onBook: (event: Event) => void;
}

/** An event drawn as a paper ticket: details on the left, a tear-off stub with date and Book on the right. */
export function EventCard({ event, onBook }: Props) {
  const blocker = bookingBlocker(event);
  const { day, month, time, weekday } = dateParts(event.startsAt);
  const lowStock = !blocker && event.seatsAvailable <= 10;

  return (
    <article className="group flex overflow-hidden rounded-2xl border border-line bg-card shadow-[0_1px_0_var(--color-line)] transition hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-12px_rgb(29_26_22/0.35)]">
      <div className="flex min-w-0 flex-1 flex-col gap-3 p-5">
        <div className="flex items-center justify-between gap-2">
          <CategoryTag category={event.category} />
          <span className="font-mono text-[11px] tracking-wider text-muted">{event.code}</span>
        </div>
        <h3 className="text-xl leading-tight font-bold text-balance">{event.name}</h3>
        <dl className="mt-auto grid gap-1 text-sm text-muted">
          <div className="flex gap-2">
            <dt className="sr-only">Venue</dt>
            <dd className="truncate">{event.venue}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="sr-only">Time</dt>
            <dd>
              {weekday} · {time}
            </dd>
          </div>
        </dl>
      </div>

      <div className="perforation w-3 shrink-0" aria-hidden />

      <div className="flex w-32 shrink-0 flex-col items-center justify-between gap-2 bg-paper/60 p-4 text-center sm:w-36">
        <div className="leading-none">
          <div className="text-4xl font-extrabold tabular-nums">{day}</div>
          <div className="mt-1 font-mono text-xs tracking-[0.2em] text-accent">{month}</div>
        </div>
        <div>
          <div className="font-mono text-sm font-semibold">{formatPrice(event.ticketPrice)}</div>
          <div className={`text-xs ${lowStock ? 'font-semibold text-accent' : 'text-muted'}`}>
            {event.seatsAvailable === 0 ? 'No seats left' : `${event.seatsAvailable} seats left`}
          </div>
        </div>
        <button
          type="button"
          className="btn-primary w-full px-2"
          disabled={!!blocker}
          onClick={() => onBook(event)}
          aria-label={blocker ? `${blocker}: ${event.name}` : `Book ${event.name}`}
        >
          {blocker ?? 'Book'}
        </button>
      </div>
    </article>
  );
}
