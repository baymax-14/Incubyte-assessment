import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { BookDialog } from './BookDialog';
import { api, ApiError } from '../lib/api';
import type { Booking, Event } from '../lib/types';


const event: Event = {
  id: 7,
  code: 'JAZZ-1',
  name: 'Jazz Night',
  venue: 'Blue Hall',
  category: 'concert',
  startsAt: '2099-02-01T20:00:00.000Z',
  ticketPrice: 25.5,
  seatsAvailable: 3,
  imageUrl: null,
};

function setup(overrides: Partial<Event> = {}) {
  const onBooked = vi.fn();
  render(
    <MemoryRouter>
      <BookDialog event={{ ...event, ...overrides }} onClose={() => {}} onBooked={onBooked} />
    </MemoryRouter>,
  );
  return { onBooked, user: userEvent.setup() };
}

const ticketsInput = () => screen.getByLabelText('Tickets');
const more = () => screen.getByRole('button', { name: 'One more ticket', hidden: true });
const fewer = () => screen.getByRole('button', { name: 'One fewer ticket', hidden: true });
const confirm = () => screen.getByRole('button', { name: /confirm booking/i, hidden: true });

describe('BookDialog', () => {
  beforeEach(() => { vi.restoreAllMocks(); vi.spyOn(api, 'book'); });

  it('starts at one ticket and shows the total', () => {
    setup();
    expect(ticketsInput()).toHaveValue(1);
    expect(screen.getByText('$25.50', { selector: '.text-2xl' })).toBeInTheDocument();
  });

  it('updates the total as tickets change', async () => {
    const { user } = setup();
    await user.click(more());
    await user.click(more());
    expect(ticketsInput()).toHaveValue(3);
    expect(screen.getByText('$76.50')).toBeInTheDocument();
  });

  it('cannot go below 1 or above the seats available with the buttons', async () => {
    const { user } = setup();
    expect(fewer()).toBeDisabled();
    await user.click(more());
    await user.click(more());
    expect(more()).toBeDisabled();
  });

  it.each([['0'], ['4'], ['1.5']])('blocks confirming %s tickets typed by hand', async (typed) => {
    const { user } = setup();
    await user.clear(ticketsInput());
    await user.type(ticketsInput(), typed);
    expect(confirm()).toBeDisabled();
    expect(screen.getByText(/whole number from 1 to 3/i)).toBeInTheDocument();
  });

  it('books the chosen number of tickets and shows the confirmation', async () => {
    const booking: Booking = {
      id: 1, tickets: 2, totalPrice: 51, bookedAt: '2026-12-10T10:00:00.000Z', status: 'confirmed', cancelledAt: null,
      event: { ...event, imageUrl: null },
    };
    vi.mocked(api.book).mockResolvedValue(booking);
    const { user, onBooked } = setup();
    await user.click(more());
    await user.click(confirm());

    expect(api.book).toHaveBeenCalledWith(7, 2);
    expect(onBooked).toHaveBeenCalledWith(booking);
    expect(await screen.findByText(/2 tickets booked for Jazz Night/i)).toBeInTheDocument();
    expect(screen.getByText('BK-000001')).toBeInTheDocument();
  });

  it("shows the server's error and lets the user try again", async () => {
    vi.mocked(api.book).mockImplementation(async () => { throw new ApiError(409, 'NOT_ENOUGH_SEATS', 'Only 1 seat(s) left for this event'); });
    const { user, onBooked } = setup();
    await user.click(confirm());

    expect(await screen.findByText('Only 1 seat(s) left for this event')).toBeInTheDocument();
    expect(onBooked).not.toHaveBeenCalled();
    expect(confirm()).toBeEnabled();
  });
});
