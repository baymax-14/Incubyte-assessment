import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { Count } from './ui';

describe('Count', () => {
  it('shows the number with its label straight away on first render', () => {
    render(<Count value={12} suffix=" seats left" />);
    expect(screen.getByText('12 seats left')).toBeInTheDocument();
  });

  it('counts to the new number when it changes', async () => {
    const { rerender } = render(<Count value={12} suffix=" seats left" />);
    rerender(<Count value={9} suffix=" seats left" />);
    expect(screen.queryByText('9 seats left')).toBeNull(); // not a jump: it starts from 12
    await waitFor(() => expect(screen.getByText('9 seats left')).toBeInTheDocument(), { timeout: 2000 });
  });
});
