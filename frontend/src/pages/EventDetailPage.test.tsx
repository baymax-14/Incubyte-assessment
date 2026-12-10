import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { EventDetailPage } from './EventDetailPage';
import { api, ApiError } from '../lib/api';
import type { Event } from '../lib/types';

const event: Event = {
  id: 3, code: 'SPRT-001', name: 'City Derby Final', venue: 'North Stadium', category: 'sports',
  startsAt: '2099-01-01T20:00:00.000Z', ticketPrice: 35, seatsAvailable: 100, imageUrl: null,
};

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/events/:id" element={<EventDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );

describe('EventDetailPage', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('says the event was not found for a 404', async () => {
    vi.spyOn(api, 'getEvent').mockRejectedValue(new ApiError(404, 'NOT_FOUND', 'Event not found'));
    renderAt('/events/99');
    expect(await screen.findByText('Event not found')).toBeInTheDocument();
  });

  it('shows other errors with a retry instead of "not found"', async () => {
    const get = vi
      .spyOn(api, 'getEvent')
      .mockRejectedValueOnce(new ApiError(0, 'NETWORK_ERROR', 'Could not reach the server.'))
      .mockResolvedValueOnce(event);
    renderAt('/events/3');
    expect(await screen.findByText('Could not reach the server.')).toBeInTheDocument();
    expect(screen.queryByText('Event not found')).toBeNull();

    await userEvent.setup().click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('heading', { name: 'City Derby Final' })).toBeInTheDocument();
    expect(get).toHaveBeenCalledTimes(2);
  });
});
