import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { AdminPage } from './AdminPage';
import { api, ApiError } from '../lib/api';
import type { Event } from '../lib/types';

const event: Event = {
  id: 1, code: 'E-1', name: 'Derby', venue: 'Hall', category: 'sports',
  startsAt: '2099-01-01T20:00:00.000Z', ticketPrice: 10, seatsAvailable: 50, imageUrl: null,
};

const renderPage = () => render(<MemoryRouter><AdminPage /></MemoryRouter>);

describe('AdminPage', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('keeps the stat boxes in place while the numbers load, so the table does not jump', async () => {
    vi.spyOn(api, 'listEvents').mockResolvedValue([event]);
    vi.spyOn(api, 'stats').mockReturnValue(new Promise(() => {}));
    renderPage();
    await screen.findByRole('table');
    expect(screen.getByText('Tickets sold')).toBeInTheDocument();
  });

  it('shows a dash, not 0, for tickets sold when the numbers fail to load', async () => {
    vi.spyOn(api, 'listEvents').mockResolvedValue([event]);
    vi.spyOn(api, 'stats').mockRejectedValue(new ApiError(500, 'INTERNAL_ERROR', 'Something went wrong'));
    renderPage();
    const row = (await screen.findByText('Derby')).closest('tr')!;
    const sold = within(row).getAllByRole('cell')[3];
    expect(sold).toHaveTextContent('–');
  });
});
