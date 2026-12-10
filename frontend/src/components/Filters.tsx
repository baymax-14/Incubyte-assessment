import { useState, type FormEvent } from 'react';
import { CATEGORIES } from '../lib/types';

export interface FilterValues {
  q: string;
  venue: string;
  category: string;
  from: string; // yyyy-mm-dd
  to: string;
  minPrice: string;
  maxPrice: string;
}

export const EMPTY_FILTERS: FilterValues = { q: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '' };

interface Props {
  value: FilterValues;
  onChange: (value: FilterValues) => void;
}

export function Filters({ value, onChange }: Props) {
  const [draft, setDraft] = useState(value);
  const [open, setOpen] = useState(() => Object.entries(value).some(([k, v]) => k !== 'q' && k !== 'category' && v));
  const set = (key: keyof FilterValues) => (e: { target: { value: string } }) => setDraft({ ...draft, [key]: e.target.value });
  const active = Object.values(value).some(Boolean);

  function submit(e: FormEvent) {
    e.preventDefault();
    onChange(draft);
  }

  function pickCategory(category: string) {
    const next = { ...draft, category: draft.category === category ? '' : category };
    setDraft(next);
    onChange(next);
  }

  return (
    <form onSubmit={submit} role="search" className="grid gap-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="q" className="sr-only">Search events by name</label>
        <input id="q" value={draft.q} onChange={set('q')} placeholder="Search events…" className="field flex-1 py-2.5 text-base" />
        <div className="flex gap-2">
          <button type="button" className="btn-ghost" aria-expanded={open} aria-controls="more-filters" onClick={() => setOpen(!open)}>
            Filters
          </button>
          <button type="submit" className="btn-primary flex-1 sm:flex-none">Search</button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Category">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={draft.category === c}
            onClick={() => pickCategory(c)}
            className={`rounded-full border px-3 py-1 text-sm font-semibold capitalize transition ${
              draft.category === c ? 'border-ink bg-ink text-paper' : 'border-line bg-card text-muted hover:border-ink hover:text-ink'
            }`}
          >
            {c}
          </button>
        ))}
        {active && (
          <button
            type="button"
            className="px-2 text-sm font-semibold text-accent underline underline-offset-4"
            onClick={() => {
              setDraft(EMPTY_FILTERS);
              onChange(EMPTY_FILTERS);
            }}
          >
            Clear all
          </button>
        )}
      </div>

      {open && (
        <div id="more-filters" className="grid gap-3 rounded-2xl border border-line bg-card p-4 sm:grid-cols-2 lg:grid-cols-5">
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
        </div>
      )}
    </form>
  );
}
