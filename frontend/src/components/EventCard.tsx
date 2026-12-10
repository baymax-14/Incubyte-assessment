import { Link, useNavigate } from 'react-router';
import type { Event } from '../lib/types';
import { formatPrice, formatTime } from '../lib/format';
import { bookingBlocker } from '../lib/rules';
import { Count, DateBlock, EventImage, categoryLabel } from './ui';
import { navigateWithTransition, photoTransition } from '../lib/transition';

interface Props {
  event: Event;
  onBook: (event: Event) => void;
}

/** Poster-style listing: photo on the left, title, venue and the booking row on the right. */
export function EventCard({ event, onBook }: Props) {
  const blocker = bookingBlocker(event);
  const lowStock = !blocker && event.seatsAvailable <= 10;
  const href = `/events/${event.id}`;
  const navigate = useNavigate();

  // Plain clicks morph the photo into the event page; modified clicks (new tab etc.) stay native.
  // The event goes along as state so the page can draw at once, with the photo ready to morph into.
  function open(e: React.MouseEvent) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigateWithTransition(navigate, href, { event });
  }

  return (
    <article className="grid grid-cols-[8.5rem_1fr] gap-4 sm:grid-cols-[13rem_1fr] sm:gap-5 lg:grid-cols-[10rem_1fr] xl:grid-cols-[13rem_1fr]">
      <Link to={href} onClick={open} tabIndex={-1} aria-hidden className="group block overflow-hidden rounded-md">
        <EventImage
          src={event.imageUrl}
          category={event.category}
          style={{ viewTransitionName: photoTransition(event.id) }}
          className="aspect-[4/5] w-full transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </Link>
      <div className="flex min-w-0 flex-col">
        <h3 className="headline text-2xl text-balance sm:text-4xl">
          <Link to={href} onClick={open} className="hover:underline hover:decoration-2 hover:underline-offset-4">
            {event.name}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-muted">{event.venue}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="pill">{categoryLabel(event.category)}</span>
          <span className={`pill ${lowStock ? 'border-warn text-warn' : event.seatsAvailable === 0 ? 'text-muted' : ''}`}>
            {event.seatsAvailable === 0 ? 'No seats left' : <Count value={event.seatsAvailable} suffix=" seats left" />}
          </span>
        </div>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4">
          <div className="flex items-end gap-3">
            <DateBlock iso={event.startsAt} />
            <div className="text-sm">
              <div className="text-muted">{formatTime(event.startsAt)}</div>
              <div className="font-semibold tabular-nums">{formatPrice(event.ticketPrice)}</div>
            </div>
          </div>
          <button
            type="button"
            className="btn-outline"
            disabled={!!blocker}
            onClick={() => onBook(event)}
            aria-label={blocker ? `${blocker}: ${event.name}` : `Book ${event.name}`}
          >
            {blocker ?? 'Book tickets'}
          </button>
        </div>
      </div>
    </article>
  );
}
