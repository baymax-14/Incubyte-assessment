import { useState } from 'react';
import type { Category } from '../lib/types';

export function ArrowIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
      <path d="M4 10h11m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Calendar-style block: weekday, day number, month and year. */
export function DateBlock({ iso, dark = false }: { iso: string; dark?: boolean }) {
  const d = new Date(iso);
  const weekday = d.toLocaleDateString(undefined, { weekday: 'short' });
  const month = d.toLocaleDateString(undefined, { month: 'short' });
  const year = String(d.getFullYear()).slice(2);
  return (
    <div
      className={`flex w-16 shrink-0 flex-col overflow-hidden rounded-md border text-center ${
        dark ? 'border-white/20 bg-white text-ink' : 'border-outline bg-surface'
      }`}
    >
      <span className="bg-surface-2 py-0.5 font-display text-xs uppercase">{weekday}</span>
      <span className="font-display text-3xl leading-tight tabular-nums">{d.getDate()}</span>
      <span className="pb-1 font-display text-xs uppercase">
        {month} {year}
      </span>
    </div>
  );
}

const CATEGORY_LABEL: Record<Category, string> = {
  concert: 'Concert',
  conference: 'Conference',
  sports: 'Sports',
  theatre: 'Theatre',
};
export const categoryLabel = (c: Category) => CATEGORY_LABEL[c];

/** Event photo, or a dark panel with the category name when there's no photo or it fails to load. */
export function EventImage({
  src,
  category,
  className = '',
  alt = '',
}: {
  src: string | null;
  category: Category;
  className?: string;
  alt?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={`@container flex items-end overflow-hidden bg-night p-[6%] ${className}`} role={alt ? 'img' : undefined} aria-label={alt || undefined}>
        <span className="headline text-[clamp(0.5rem,14cqw,2rem)] text-white/25">{CATEGORY_LABEL[category]}</span>
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={`object-cover ${className}`} />;
}
