import { useEffect, useLayoutEffect, useRef, useState } from 'react';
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
  style,
}: {
  src: string | null;
  category: Category;
  className?: string;
  alt?: string;
  style?: React.CSSProperties;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div style={style} className={`@container flex items-end overflow-hidden bg-night p-[6%] ${className}`} role={alt ? 'img' : undefined} aria-label={alt || undefined}>
        <span className="headline text-[clamp(0.5rem,14cqw,2rem)] text-white/25">{CATEGORY_LABEL[category]}</span>
      </div>
    );
  }
  return <img src={src} alt={alt} style={style} loading="lazy" onError={() => setFailed(true)} className={`object-cover ${className}`} />;
}

/**
 * A number that counts from its old value to the new one when it changes, so a change
 * (like seats going after a booking) is seen rather than swapped. Reduced motion: it just updates.
 */
export function Count({ value, suffix = '', className = '' }: { value: number; suffix?: string; className?: string }) {
  const [shown, setShown] = useState(value);
  const shownRef = useRef(value);

  useEffect(() => {
    const from = shownRef.current;
    if (from === value) return;
    const set = (n: number) => {
      shownRef.current = n;
      setShown(n);
    };
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return set(value);
    const start = performance.now();
    let frame = 0;
    const tick = () => {
      // one clock for start and progress, clamped, so the number can never overshoot
      const t = Math.min(1, Math.max(0, (performance.now() - start) / 700));
      set(Math.round(from + (value - from) * (1 - (1 - t) ** 4))); // ease-out quart
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return (
    <span className={`tabular-nums ${className}`}>
      {shown}
      {suffix}
    </span>
  );
}

/**
 * Underline that slides to the active tab (the [aria-selected] or [aria-pressed] button)
 * inside a `relative` container, so switching tabs shows where you moved from and to.
 */
export function ActiveUnderline({ container, active, className = 'bottom-0' }: { container: React.RefObject<HTMLElement | null>; active: string; className?: string }) {
  const [box, setBox] = useState<{ x: number; w: number } | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const el = container.current?.querySelector<HTMLElement>('[aria-selected="true"],[aria-pressed="true"]');
      setBox(el ? { x: el.offsetLeft, w: el.offsetWidth } : null);
    };
    measure();
    document.fonts?.ready.then(measure); // tab widths change once the web font loads
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [container, active]);

  if (!box) return null;
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute left-0 h-0.5 bg-ink transition-[translate,width] duration-300 ease-(--ease-out-expo) ${className}`}
      style={{ translate: `${box.x}px`, width: box.w }}
    />
  );
}
