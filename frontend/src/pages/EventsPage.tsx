import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { api, type SearchParams } from '../lib/api';
import { useLoad } from '../lib/useLoad';
import type { Event } from '../lib/types';
import { EventCard } from '../components/EventCard';
import { BookDialog } from '../components/BookDialog';
import { EMPTY_FILTERS, Filters, type FilterValues } from '../components/Filters';
import { CardSkeleton, EmptyState, Notice } from '../components/Notice';

/** Turns the UI's filter fields into API search params; date inputs cover whole local days. */
function toSearchParams(f: FilterValues): SearchParams {
  const params: SearchParams = {};
  if (f.q) params.name = f.q;
  if (f.venue) params.venue = f.venue;
  if (f.category) params.category = f.category;
  if (f.from) params.from = new Date(`${f.from}T00:00:00`).toISOString();
  if (f.to) params.to = new Date(`${f.to}T23:59:59.999`).toISOString();
  if (f.minPrice) params.minPrice = f.minPrice;
  if (f.maxPrice) params.maxPrice = f.maxPrice;
  return params;
}

export function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters: FilterValues = { ...EMPTY_FILTERS, ...Object.fromEntries(searchParams) };
  const query = toSearchParams(filters);
  const key = JSON.stringify(query);
  const filtered = Object.keys(query).length > 0;

  const { data: events, error, loading, reload } = useLoad(() => (filtered ? api.searchEvents(query) : api.listEvents()), [key]);
  const [booking, setBooking] = useState<Event | null>(null);

  function applyFilters(next: FilterValues) {
    setSearchParams(Object.fromEntries(Object.entries(next).filter(([, v]) => v)));
  }

  return (
    <div className="grid gap-8">
      <header className="flex flex-col gap-2">
        <p className="font-mono text-xs tracking-[0.25em] text-accent uppercase">Upcoming</p>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">What's on</h1>
      </header>

      <Filters key={searchParams.toString()} value={filters} onChange={applyFilters} />

      {error && <Notice>{error}</Notice>}

      {loading && !events ? (
        <div className="grid gap-5 md:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : events && events.length === 0 ? (
        <EmptyState title={filtered ? 'No events match those filters' : 'Nothing on yet'}>
          {filtered ? 'Try widening the dates or price range.' : 'Check back soon.'}
        </EmptyState>
      ) : (
        <>
          {events && (
            <p className="-mb-4 text-sm text-muted" aria-live="polite">
              {events.length} event{events.length === 1 ? '' : 's'}
            </p>
          )}
          <div className={`grid gap-5 md:grid-cols-2 ${loading ? 'opacity-60' : ''}`}>
            {events?.map((event) => <EventCard key={event.id} event={event} onBook={setBooking} />)}
          </div>
        </>
      )}

      {booking && <BookDialog event={booking} onClose={() => setBooking(null)} onBooked={reload} />}
    </div>
  );
}
