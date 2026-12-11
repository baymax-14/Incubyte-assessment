import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { EventForm } from './EventForm';
import type { Event } from '../lib/types';

const fill = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const submit = () => fireEvent.submit(screen.getByRole('button', { name: /Create event|Save changes/ }).closest('form')!);

describe('EventForm', () => {
  it('explains a past date in plain words and does not submit', async () => {
    const onSubmit = vi.fn();
    render(<EventForm onSubmit={onSubmit} onCancel={() => {}} />);
    fill('Name', 'Night');
    fill('Event code', 'N-1');
    fill('Venue', 'Hall');
    fill('Date & time', '2020-01-01T10:00');
    fill('Ticket price ($)', '10');
    fill('Seats', '5');
    submit();
    expect(await screen.findByRole('alert')).toHaveTextContent('Pick a date and time in the future.');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('still saves an event that has started when its date is left unchanged', async () => {
    const started: Event = {
      id: 1, code: 'E-1', name: 'Derby', venue: 'Hall', category: 'sports',
      startsAt: '2020-01-01T10:00:00.000Z', ticketPrice: 10, seatsAvailable: 50, imageUrl: null,
    };
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<EventForm event={started} onSubmit={onSubmit} onCancel={() => {}} />);
    submit();
    await vi.waitFor(() => expect(onSubmit).toHaveBeenCalled());
  });
});
