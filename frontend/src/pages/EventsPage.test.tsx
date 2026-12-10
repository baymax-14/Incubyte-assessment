import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { EventsPage } from './EventsPage';
import { api, ApiError } from '../lib/api';
import type { Event } from '../lib/types';

const event = (id: number, name: string): Event => ({
  id, code: `E-${id}`, name, venue: 'Hall', category: 'sports',
  startsAt: '2099-01-01T20:00:00.000Z', ticketPrice: 10, seatsAvailable: 50, imageUrl: null,
});

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <EventsPage />
    </MemoryRouter>,
  );

describe('EventsPage', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('asks for the event list once when there are no filters', async () => {
    const list = vi.spyOn(api, 'listEvents').mockResolvedValue([event(1, 'Derby')]);
    const search = vi.spyOn(api, 'searchEvents');
    renderAt('/');
    expect(await screen.findByRole('heading', { name: 'Derby' })).toBeInTheDocument();
    expect(list).toHaveBeenCalledTimes(1);
    expect(search).not.toHaveBeenCalled();
  });

  it('keeps space for the Next up card while events load, so the page does not jump', () => {
    vi.spyOn(api, 'listEvents').mockReturnValue(new Promise(() => {}));
    const { container } = renderAt('/');
    expect(container.querySelector('[data-next-up-placeholder]')).not.toBeNull();
  });

  it('does not show other events as the answer when a search fails', async () => {
    vi.spyOn(api, 'listEvents').mockResolvedValue([event(1, 'Derby')]);
    vi.spyOn(api, 'searchEvents').mockRejectedValue(new ApiError(0, 'NETWORK_ERROR', 'Could not reach the server.'));
    renderAt('/?category=theatre');
    expect(await screen.findByText('Could not reach the server.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Derby' })).toBeNull();
  });
});
