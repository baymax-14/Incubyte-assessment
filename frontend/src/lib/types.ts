export type Role = 'user' | 'admin';
export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const;
export type Category = (typeof CATEGORIES)[number];

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface Event {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: Category;
  startsAt: string;
  ticketPrice: number;
  seatsAvailable: number;
  imageUrl: string | null;
}

export interface Booking {
  id: number;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: 'confirmed' | 'cancelled';
  cancelledAt: string | null;
  event: Pick<Event, 'id' | 'code' | 'name' | 'venue' | 'category' | 'startsAt' | 'imageUrl'>;
}

export interface Stats {
  upcomingEvents: number;
  confirmedBookings: number;
  ticketsSold: number;
  revenue: number;
  soldByEvent: Record<string, number>;
}
