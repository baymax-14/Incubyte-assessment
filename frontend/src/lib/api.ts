import type { Booking, Event, Stats, User } from './types';

const BASE = (import.meta.env.VITE_API_URL ?? '') + '/api';
const TOKEN_KEY = 'stub.token';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string | null) => (token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY)),
};

/** Called when the server rejects our token, so the app can log out. */
let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn: () => void) {
  onUnauthorized = fn;
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const token = tokenStore.get();
  let res: Response;
  try {
    res = await fetch(BASE + path, {
      method,
      headers: {
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', 'Could not reach the server. Check your connection and try again.');
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && token) onUnauthorized();
    throw new ApiError(res.status, data?.error?.code ?? 'UNKNOWN', data?.error?.message ?? 'Something went wrong');
  }
  return data as T;
}

export type EventInput = Omit<Event, 'id'>;
export type SearchParams = Partial<Record<'name' | 'venue' | 'category' | 'from' | 'to' | 'minPrice' | 'maxPrice' | 'sort', string>>;

export const api = {
  register: (body: { name: string; email: string; password: string }) =>
    request<{ user: User; token: string }>('POST', '/auth/register', body),
  login: (body: { email: string; password: string }) => request<{ user: User; token: string }>('POST', '/auth/login', body),

  listEvents: () => request<Event[]>('GET', '/events'),
  getEvent: (id: number) => request<Event>('GET', `/events/${id}`),
  stats: () => request<Stats>('GET', '/events/stats'),
  searchEvents: (params: SearchParams) => request<Event[]>('GET', `/events/search?${new URLSearchParams(params)}`),
  createEvent: (body: EventInput) => request<Event>('POST', '/events', body),
  updateEvent: (id: number, body: Partial<Omit<EventInput, 'seatsAvailable'>>) => request<Event>('PUT', `/events/${id}`, body),
  deleteEvent: (id: number) => request<void>('DELETE', `/events/${id}`),
  addSeats: (id: number, seats: number) => request<Event>('POST', `/events/${id}/add-seats`, { seats }),

  book: (eventId: number, tickets: number) => request<Booking>('POST', `/events/${eventId}/book`, { tickets }),
  myBookings: () => request<Booking[]>('GET', '/bookings/me'),
  cancelBooking: (id: number) => request<Booking>('POST', `/bookings/${id}/cancel`),
};
