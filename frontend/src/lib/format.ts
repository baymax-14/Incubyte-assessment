const money = new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' });
export const formatPrice = (n: number) => (n === 0 ? 'Free' : money.format(n));

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

export const dateParts = (iso: string) => {
  const d = new Date(iso);
  return {
    day: d.toLocaleDateString(undefined, { day: '2-digit' }),
    month: d.toLocaleDateString(undefined, { month: 'short' }).toUpperCase(),
    time: d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }),
    weekday: d.toLocaleDateString(undefined, { weekday: 'long' }),
  };
};

/** ISO string → value for <input type="datetime-local"> in the user's timezone. */
export function toLocalInput(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
