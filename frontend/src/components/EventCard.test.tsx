import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { EventCard as Card } from './EventCard';
import type { Event } from '../lib/types';

// EventCard links to the event page, so it needs a router around it.
const EventCard = (props: React.ComponentProps<typeof Card>) => (
  <MemoryRouter>
    <Card {...props} />
  </MemoryRouter>
);

const event: Event = {
  id: 1,
  code: 'CONC-001',
  name: 'Rock Night',
  venue: 'Arena One',
  category: 'concert',
  startsAt: '2099-03-01T18:30:00.000Z',
  ticketPrice: 49.99,
  seatsAvailable: 12,
  imageUrl: null,
};

describe('EventCard', () => {
  it('shows the event details', () => {
    render(<EventCard event={event} onBook={() => {}} />);
    expect(screen.getByRole('heading', { name: 'Rock Night' })).toBeInTheDocument();
    expect(screen.getByText('Arena One')).toBeInTheDocument();
    expect(screen.getByText('$49.99')).toBeInTheDocument();
    expect(screen.getByText(/12 seats left/i)).toBeInTheDocument();
  });

  it('links the title to the event page', () => {
    render(<EventCard event={event} onBook={() => {}} />);
    expect(screen.getByRole('link', { name: 'Rock Night' })).toHaveAttribute('href', '/events/1');
  });

  it('calls onBook when Book is clicked', async () => {
    const onBook = vi.fn();
    render(<EventCard event={event} onBook={onBook} />);
    await userEvent.click(screen.getByRole('button', { name: /book/i }));
    expect(onBook).toHaveBeenCalledWith(event);
  });

  it('disables Book when the event is sold out', () => {
    render(<EventCard event={{ ...event, seatsAvailable: 0 }} onBook={() => {}} />);
    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled();
  });

  it('disables Book when the event has started', () => {
    render(<EventCard event={{ ...event, startsAt: '2000-01-01T00:00:00.000Z' }} onBook={() => {}} />);
    expect(screen.getByRole('button', { name: /started/i })).toBeDisabled();
  });
});
