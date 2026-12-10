import { describe, it, expect, beforeEach } from 'vitest';
import { StrictMode } from 'react';
import { render, screen } from '@testing-library/react';
import { AuthProvider, useAuth } from './auth';

function WhoAmI() {
  return <p>{useAuth().user?.name ?? 'nobody'}</p>;
}

describe('AuthProvider', () => {
  beforeEach(() => localStorage.clear());

  // Regression: an effect returning the logout handler made StrictMode log users out on every reload.
  it('keeps a stored session across StrictMode effect re-runs', () => {
    localStorage.setItem('stub.token', 'token');
    localStorage.setItem('stub.user', JSON.stringify({ id: 1, name: 'Asha', email: 'a@example.com', role: 'user' }));
    render(
      <StrictMode>
        <AuthProvider>
          <WhoAmI />
        </AuthProvider>
      </StrictMode>,
    );
    expect(screen.getByText('Asha')).toBeInTheDocument();
    expect(localStorage.getItem('stub.token')).toBe('token');
  });

  it('starts logged out without a stored token', () => {
    render(<AuthProvider><WhoAmI /></AuthProvider>);
    expect(screen.getByText('nobody')).toBeInTheDocument();
  });
});
