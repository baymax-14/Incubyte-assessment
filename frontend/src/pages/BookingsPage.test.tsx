import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { BookingsPage } from './BookingsPage';
import { api, ApiError } from '../lib/api';
import type { Booking } from '../lib/types';

const event = { id: 1, code: 'E1', venue: 'Hall', category: 'concert' as const, imageUrl: null };
const booking = (id: number, name: string, overrides: Partial<Booking> = {}, startsAt = '2099-01-01T10:00:00.000Z'): Booking => ({
  id,
  tickets: 2,
  totalPrice: 40,
  bookedAt: '2026-12-01T10:00:00.000Z',
  status: 'confirmed',
  cancelledAt: null,
  event: { ...event, name, startsAt },
  ...overrides,
});

const upcoming = booking(1, 'Upcoming Show');
const cancelled = booking(2, 'Cancelled Show', { status: 'cancelled', cancelledAt: '2026-12-02T10:00:00.000Z' });
const past = booking(3, 'Past Show', {}, '2020-01-01T10:00:00.000Z');

const row = (name: string) => screen.getByRole('heading', { name }).closest('li')!;

async function renderPage(bookings: Booking[]) {
  vi.spyOn(api, 'myBookings').mockResolvedValue(bookings);
  render(
    <MemoryRouter>
      <BookingsPage />
    </MemoryRouter>,
  );
  await screen.findByRole('heading', { name: 'My bookings' });
  if (bookings.length) await screen.findByRole('heading', { name: bookings[0].event.name });
}

describe('BookingsPage', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('sorts bookings into Upcoming, Past and Cancelled tabs with counts', async () => {
    await renderPage([upcoming, cancelled, past]);
    const user = userEvent.setup();
    expect(screen.getByRole('tab', { name: 'upcoming (1)' })).toHaveAttribute('aria-selected', 'true');
    expect(within(row('Upcoming Show')).getByText('Confirmed')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Past Show' })).toBeNull();

    await user.click(screen.getByRole('tab', { name: 'past (1)' }));
    expect(within(row('Past Show')).getByText('Past')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'cancelled (1)' }));
    expect(within(row('Cancelled Show')).getByText('Cancelled')).toBeInTheDocument();
  });

  it('shows Cancel only on confirmed bookings for events that have not started', async () => {
    await renderPage([upcoming, cancelled, past]);
    const user = userEvent.setup();
    expect(within(row('Upcoming Show')).getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'past (1)' }));
    expect(within(row('Past Show')).queryByRole('button', { name: 'Cancel' })).toBeNull();
    await user.click(screen.getByRole('tab', { name: 'cancelled (1)' }));
    expect(within(row('Cancelled Show')).queryByRole('button', { name: 'Cancel' })).toBeNull();
  });

  it('cancels after confirmation and updates the row', async () => {
    const cancel = vi.spyOn(api, 'cancelBooking').mockResolvedValue({ ...upcoming, status: 'cancelled', cancelledAt: '2026-12-10T10:00:00.000Z' });
    await renderPage([upcoming]);
    const user = userEvent.setup();

    await user.click(within(row('Upcoming Show')).getByRole('button', { name: 'Cancel' }));
    expect(cancel).not.toHaveBeenCalled(); // nothing happens until confirmed
    await user.click(screen.getByRole('button', { name: 'Cancel booking', hidden: true }));

    expect(cancel).toHaveBeenCalledWith(1);
    // it moves to the Cancelled tab
    expect(await screen.findByRole('tab', { name: 'cancelled (1)' })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'cancelled (1)' }));
    expect(within(row('Upcoming Show')).getByText('Cancelled')).toBeInTheDocument();
    expect(within(row('Upcoming Show')).queryByRole('button', { name: 'Cancel' })).toBeNull();
  });

  it('shows the server error if cancelling fails', async () => {
    vi.spyOn(api, 'cancelBooking').mockImplementation(async () => {
      throw new ApiError(409, 'EVENT_STARTED', 'Bookings cannot be cancelled after the event starts');
    });
    await renderPage([upcoming]);
    const user = userEvent.setup();
    await user.click(within(row('Upcoming Show')).getByRole('button', { name: 'Cancel' }));
    await user.click(screen.getByRole('button', { name: 'Cancel booking', hidden: true }));
    expect(await screen.findByText('Bookings cannot be cancelled after the event starts')).toBeInTheDocument();
  });

  it('shows an empty state with no bookings', async () => {
    await renderPage([]);
    expect(await screen.findByText('No bookings yet')).toBeInTheDocument();
  });
});
