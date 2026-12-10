import type { SearchParams } from './api';

/** Filters as they live in the URL. */
export type FilterState = Partial<Record<'q' | 'category' | 'when' | 'venue' | 'from' | 'to' | 'minPrice' | 'maxPrice' | 'sort', string>>;

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const endOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);

/** Local date range for the quick tabs: "weekend" (Sat–Sun) or "month" (now to month end). */
export function whenRange(when: string, now = new Date()): { from: Date; to: Date } | null {
  if (when === 'weekend') {
    const day = now.getDay(); // 0 = Sunday
    const saturday = startOfDay(now);
    saturday.setDate(saturday.getDate() + (day === 0 ? -1 : 6 - day));
    const sunday = new Date(saturday);
    sunday.setDate(sunday.getDate() + 1);
    return { from: saturday, to: endOfDay(sunday) };
  }
  if (when === 'month') {
    // start of today, not "now": a moving start would change the query on every render
    return { from: startOfDay(now), to: endOfDay(new Date(now.getFullYear(), now.getMonth() + 1, 0)) };
  }
  return null;
}

export function toSearchParams(f: FilterState, now = new Date()): SearchParams {
  const p: SearchParams = {};
  if (f.q) p.name = f.q;
  if (f.venue) p.venue = f.venue;
  if (f.category) p.category = f.category;
  if (f.minPrice) p.minPrice = f.minPrice;
  if (f.maxPrice) p.maxPrice = f.maxPrice;
  if (f.sort && f.sort !== 'date') p.sort = f.sort;

  if (f.from || f.to) {
    // date inputs give yyyy-mm-dd; cover the whole local day
    if (f.from) p.from = new Date(`${f.from}T00:00:00`).toISOString();
    if (f.to) p.to = new Date(`${f.to}T23:59:59.999`).toISOString();
  } else if (f.when) {
    const range = whenRange(f.when, now);
    if (range) {
      p.from = range.from.toISOString();
      p.to = range.to.toISOString();
    }
  }
  return p;
}
