import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { api } from '../lib/api';
import { useLoad } from '../lib/useLoad';
import { countdown } from '../lib/format';
import { bookingBlocker } from '../lib/rules';
import { toSearchParams, type FilterState } from '../lib/filters';
import { CATEGORIES, type Event } from '../lib/types';
import { MOTION_OK, gsap, useGSAP } from '../lib/gsap';
import { EventCard } from '../components/EventCard';
import { BookDialog } from '../components/BookDialog';
import { Container } from '../components/Layout';
import { ActiveUnderline, ArrowIcon, EventImage, categoryLabel } from '../components/ui';
import { CardSkeleton, EmptyState, Notice } from '../components/Notice';

const WHEN_TABS = [
  { value: '', label: 'All' },
  { value: 'weekend', label: 'This weekend' },
  { value: 'month', label: 'This month' },
];

export function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = Object.fromEntries(searchParams) as FilterState;
  const query = toSearchParams(filters);
  const filtered = Object.keys(query).length > 0;

  // All upcoming events: the list when unfiltered, and the hero's "Next up" pick either way.
  const all = useLoad(api.listEvents, []);
  // Only searched when filters are set, so the unfiltered page asks for the list once.
  const results = useLoad(() => (filtered ? api.searchEvents(query) : Promise.resolve(null)), [JSON.stringify(query)]);
  const list = filtered ? results : all;
  // a failed request keeps its last data; don't show it as the answer to the new filters
  const events = list.error ? null : list.data;
  const featured = all.data?.find((e) => !bookingBlocker(e)) ?? null;

  const [booking, setBooking] = useState<Event | null>(null);
  const whenRef = useRef<HTMLDivElement>(null);

  /** Updates URL filters; empty values are dropped so URLs stay short. */
  function update(changes: FilterState) {
    const next = { ...filters, ...changes };
    setSearchParams(Object.fromEntries(Object.entries(next).filter(([, v]) => v)) as Record<string, string>);
  }

  const reloadAll = () => {
    all.reload();
    results.reload();
  };

  return (
    <>
      {/* keyed on the search text so it follows the URL, e.g. after Clear filters */}
      <Hero key={filters.q ?? ''} featured={featured} loading={!all.data && !all.error} filters={filters} onSearch={update} onFeaturedStarted={all.reload} />

      <Container className="py-14 md:py-20">
        <div className="flex flex-col gap-6 border-b border-line pb-4 md:flex-row md:items-end md:justify-between">
          <h2 id="upcoming" className="headline text-5xl md:text-6xl">
            Upcoming events
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="sort" className="text-sm text-muted">
              Sort
            </label>
            <select id="sort" value={filters.sort ?? 'date'} onChange={(e) => update({ sort: e.target.value })} className="field w-auto py-1.5">
              <option value="date">Soonest first</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
          <div ref={whenRef} className="relative flex gap-5" role="group" aria-label="When">
            {WHEN_TABS.map((tab) => {
              const active = (filters.when ?? '') === tab.value && !filters.from && !filters.to;
              return (
                <button
                  key={tab.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => update({ when: tab.value, from: '', to: '' })}
                  className={`border-b-2 pb-1 text-sm font-semibold transition-colors ${
                    active ? 'border-transparent text-ink' : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
            <ActiveUnderline container={whenRef} active={`${filters.when ?? ''}|${filters.from ?? ''}|${filters.to ?? ''}`} />
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Category">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={filters.category === c}
                onClick={() => update({ category: filters.category === c ? '' : c })}
                className={`rounded-full border px-3 py-1 text-sm font-medium transition-colors ${
                  filters.category === c ? 'border-ink bg-ink text-white' : 'border-outline text-ink hover:border-ink'
                }`}
              >
                {categoryLabel(c)}
              </button>
            ))}
          </div>
          <MoreFilters key={searchParams.toString()} filters={filters} onApply={update} />
          {filtered && (
            <button type="button" className="text-sm font-semibold underline underline-offset-4" onClick={() => setSearchParams({})}>
              Clear filters
            </button>
          )}
        </div>

        {list.error ? (
          <div className="mt-8 grid justify-items-start gap-4">
            <Notice>{list.error}</Notice>
            <button type="button" className="btn-outline" disabled={list.loading} onClick={list.reload}>
              {list.loading ? 'Trying again…' : 'Try again'}
            </button>
          </div>
        ) : !events ? (
          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            {Array.from({ length: 4 }, (_, i) => <CardSkeleton key={i} />)}
          </div>
        ) : events.length === 0 ? (
          <div className="mt-10">
            <EmptyState title={filtered ? 'No events match' : 'Nothing on yet'}>
              {filtered ? 'Try another date range, category or price.' : 'New events will show up here.'}
              {filtered && (
                <div className="mt-4">
                  <button type="button" className="btn-outline" onClick={() => setSearchParams({})}>
                    Clear filters
                  </button>
                </div>
              )}
            </EmptyState>
          </div>
        ) : (
          <>
            <p className="mt-6 text-sm text-muted" aria-live="polite">
              {events.length} event{events.length === 1 ? '' : 's'}
            </p>
            {/* keyed on the result set, so a new set of results fades in rather than swapping */}
            <div key={events.map((e) => e.id).join()} className={`animate-fade-in mt-6 grid gap-x-10 gap-y-12 lg:grid-cols-2 ${list.loading ? 'opacity-60' : ''}`}>
              {events.map((event) => (
                <EventCard key={event.id} event={event} onBook={setBooking} />
              ))}
            </div>
          </>
        )}
      </Container>

      {booking && <BookDialog event={booking} onClose={() => setBooking(null)} onBooked={reloadAll} />}
    </>
  );
}

interface HeroProps {
  featured: Event | null;
  loading: boolean;
  filters: FilterState;
  onSearch: (f: FilterState) => void;
  onFeaturedStarted: () => void;
}

function Hero({ featured, loading, filters, onSearch, onFeaturedStarted }: HeroProps) {
  const [q, setQ] = useState(filters.q ?? '');
  const [category, setCategory] = useState(filters.category ?? '');
  // follow the category chips without remounting, so unsent search text survives
  useEffect(() => {
    setCategory(filters.category ?? '');
  }, [filters.category]);

  function submit(e: FormEvent) {
    e.preventDefault();
    onSearch({ q, category });
    document.getElementById('upcoming')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <section className="on-dark relative isolate overflow-hidden bg-night text-white">
      {featured?.imageUrl && <HeroPhoto key={featured.imageUrl} src={featured.imageUrl} />}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/60 to-night/20" />
      <Container className="flex min-h-[32rem] flex-col justify-end gap-8 py-12 md:min-h-[38rem] md:flex-row md:items-end md:justify-between md:py-16">
        <div className="max-w-3xl">
          <h1 className="headline text-6xl text-balance sm:text-7xl md:text-8xl">What's happening live?</h1>
          <form
            onSubmit={submit}
            role="search"
            className="mt-8 grid gap-3 rounded-lg border border-white/10 bg-night/50 p-3 backdrop-blur-md sm:grid-cols-[1fr_11rem_auto]"
          >
            <label htmlFor="q" className="sr-only">
              Search by event name
            </label>
            <input id="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by event name" className="field-dark" />
            <label htmlFor="hero-category" className="sr-only">
              Category
            </label>
            <select id="hero-category" value={category} onChange={(e) => setCategory(e.target.value)} className="field-dark [&>option]:text-ink">
              <option value="">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {categoryLabel(c)}
                </option>
              ))}
            </select>
            <button type="submit" className="btn-light py-2.5">
              Search
            </button>
          </form>
        </div>
        {featured ? <NextUp event={featured} onStarted={onFeaturedStarted} /> : loading && <NextUpPlaceholder />}
      </Container>
    </section>
  );
}

/**
 * The hero's background photo: develops in once it has downloaded instead of popping in, then drifts
 * down slower than the page as you scroll past, so the hero reads as a deep poster rather than a flat band.
 */
function HeroPhoto({ src }: { src: string }) {
  const [loaded, setLoaded] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.to(img.current, {
        yPercent: 18,
        ease: 'none',
        scrollTrigger: { trigger: img.current!.parentElement, start: 'top top', end: 'bottom top', scrub: true },
      });
    });
  });
  return (
    <img
      ref={img}
      src={src}
      alt=""
      onLoad={() => setLoaded(true)}
      className={`absolute inset-0 -z-10 h-full w-full object-cover transition-opacity duration-600 ease-(--ease-out-expo) motion-reduce:duration-200 ${loaded ? 'opacity-55' : 'opacity-0'}`}
    />
  );
}

/** The soonest event you can still book, with a live countdown: the page's one moving part. */
function NextUp({ event, onStarted }: { event: Event; onStarted: () => void }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  // once it starts it can't be booked: reload so the card moves to the next event
  const started = now >= new Date(event.startsAt);
  useEffect(() => {
    if (started) onStarted();
  }, [started, onStarted]);

  return (
    <Link
      to={`/events/${event.id}`}
      className="group block w-full shrink-0 animate-fade-in overflow-hidden rounded-lg border border-white/10 bg-night-2/80 backdrop-blur-md md:w-72"
    >
      <EventImage src={event.imageUrl} category={event.category} className="h-36 w-full" />
      <div className="grid gap-1 p-4">
        <span className="text-xs text-night-muted">Next up</span>
        <span className="headline text-2xl">{event.name}</span>
        <span className="text-sm text-night-muted">
          Starts in <span className="font-semibold text-white tabular-nums">{countdown(event.startsAt, now)}</span>
        </span>
        <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold group-hover:underline">
          See details <ArrowIcon />
        </span>
      </div>
    </Link>
  );
}

/** Same frame and line heights as NextUp, so the hero doesn't jump when the card arrives (stacked on phones). */
function NextUpPlaceholder() {
  return (
    <div data-next-up-placeholder aria-hidden className="w-full shrink-0 overflow-hidden rounded-lg border border-white/10 bg-night-2/80 md:w-72">
      <div className="h-36 animate-pulse bg-white/5" />
      <div className="invisible grid gap-1 p-4">
        <span className="text-xs">Next up</span>
        <span className="headline text-2xl">Loading</span>
        <span className="text-sm">Starts in</span>
        <span className="mt-2 text-sm">See details</span>
      </div>
    </div>
  );
}

/** Venue, exact dates and price range, tucked behind a toggle. */
function MoreFilters({ filters, onApply }: { filters: FilterState; onApply: (f: FilterState) => void }) {
  const fields = ['venue', 'from', 'to', 'minPrice', 'maxPrice'] as const;
  const [open, setOpen] = useState(() => fields.some((k) => filters[k]));
  const [draft, setDraft] = useState<FilterState>(() => Object.fromEntries(fields.map((k) => [k, filters[k] ?? ''])));
  const set = (key: (typeof fields)[number]) => (e: { target: { value: string } }) => setDraft({ ...draft, [key]: e.target.value });

  return (
    <>
      <button type="button" className="text-sm font-semibold text-muted hover:text-ink" aria-expanded={open} aria-controls="more-filters" onClick={() => setOpen(!open)}>
        {open ? 'Fewer filters' : 'More filters'}
      </button>
      {open && (
        <form
          id="more-filters"
          onSubmit={(e) => {
            e.preventDefault();
            onApply({ ...draft, when: draft.from || draft.to ? '' : filters.when });
          }}
          className="grid w-full gap-3 rounded-lg border border-line bg-surface p-4 transition-[opacity,translate] duration-200 ease-(--ease-out-expo) starting:-translate-y-1 starting:opacity-0 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr_auto] lg:items-end"
        >
          <div>
            <label htmlFor="venue" className="label">Venue</label>
            <input id="venue" value={draft.venue} onChange={set('venue')} className="field" />
          </div>
          <div>
            <label htmlFor="from" className="label">From</label>
            <input id="from" type="date" value={draft.from} onChange={set('from')} className="field" />
          </div>
          <div>
            <label htmlFor="to" className="label">To</label>
            <input id="to" type="date" value={draft.to} min={draft.from || undefined} onChange={set('to')} className="field" />
          </div>
          <div>
            <label htmlFor="minPrice" className="label">Min price</label>
            <input id="minPrice" type="number" min="0" step="0.01" value={draft.minPrice} onChange={set('minPrice')} className="field" />
          </div>
          <div>
            <label htmlFor="maxPrice" className="label">Max price</label>
            <input id="maxPrice" type="number" min="0" step="0.01" value={draft.maxPrice} onChange={set('maxPrice')} className="field" />
          </div>
          <button type="submit" className="btn-primary">Apply</button>
        </form>
      )}
    </>
  );
}
