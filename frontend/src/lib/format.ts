const money = new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' });
export const formatPrice = (n: number) => (n === 0 ? 'Free' : money.format(n));

/** e.g. "Fri 18 Dec, 8:30 pm" */
export const formatDate = (iso: string) => {
  const d = new Date(iso);
  const day = d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  return `${day}, ${formatTime(iso)}`;
};

export const formatTime = (iso: string) => new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

export const dateParts = (iso: string) => {
  const d = new Date(iso);
  return {
    day: String(d.getDate()),
    month: d.toLocaleDateString(undefined, { month: 'short' }),
    weekday: d.toLocaleDateString(undefined, { weekday: 'long' }),
    time: formatTime(iso),
  };
};

/** "3d 4h 12m" style countdown; seconds only in the final hour. */
export function countdown(iso: string, now = new Date()) {
  let s = Math.max(0, Math.floor((new Date(iso).getTime() - now.getTime()) / 1000));
  const d = Math.floor(s / 86400);
  s -= d * 86400;
  const h = Math.floor(s / 3600);
  s -= h * 3600;
  const m = Math.floor(s / 60);
  s -= m * 60;
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${s}s`;
}

/** ISO string → value for <input type="datetime-local"> in the user's timezone. */
export function toLocalInput(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
