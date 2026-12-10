import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { App } from './App';
import { AuthProvider } from './lib/auth';
import { api } from './lib/api';
import type { Role } from './lib/types';

function login(role: Role) {
  localStorage.setItem('stub.token', 'token');
  localStorage.setItem('stub.user', JSON.stringify({ id: 1, name: 'Asha', email: 'a@example.com', role }));
}

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('route guards', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    vi.spyOn(api, 'listEvents').mockResolvedValue([]);
    vi.spyOn(api, 'myBookings').mockResolvedValue([]);
    vi.spyOn(api, 'stats').mockResolvedValue({ upcomingEvents: 0, confirmedBookings: 0, ticketsSold: 0, revenue: 0, soldByEvent: {} });
  });

  it.each(['/', '/bookings', '/admin'])('sends a guest at %s to the login page', async (path) => {
    renderAt(path);
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
  });

  it('keeps a regular user out of the admin page and hides its link', async () => {
    login('user');
    renderAt('/admin');
    expect(await screen.findByRole('heading', { name: "What's happening live?" })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Admin' })).toBeNull();
  });

  it('lets an admin open the admin page', async () => {
    login('admin');
    renderAt('/admin');
    expect(await screen.findByRole('heading', { name: 'Manage events' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Admin' })).toBeInTheDocument();
  });

  it('sends a logged-in user away from the login page', async () => {
    login('user');
    renderAt('/login');
    expect(await screen.findByRole('heading', { name: "What's happening live?" })).toBeInTheDocument();
  });
});
