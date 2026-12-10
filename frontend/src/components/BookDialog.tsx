import { useState } from 'react';
import type { Booking, Event } from '../lib/types';
import { formatDate } from '../lib/format';
import { Modal } from './Modal';
import { TicketPicker } from './TicketPicker';
import { BookingTicket } from './BookingTicket';

interface Props {
  event: Event;
  onClose: () => void;
  onBooked: (booking: Booking) => void;
}

export function BookDialog({ event, onClose, onBooked }: Props) {
  const [booking, setBooking] = useState<Booking | null>(null);

  if (booking) {
    return (
      <Modal title="You're going" onClose={onClose}>
        <BookingTicket booking={booking} onClose={onClose} />
      </Modal>
    );
  }
  return (
    <Modal title={event.name} onClose={onClose}>
      <p className="mb-5 text-sm text-muted">
        {event.venue}, {formatDate(event.startsAt)}
      </p>
      <TicketPicker
        event={event}
        onBooked={(b) => {
          setBooking(b);
          onBooked(b);
        }}
      />
    </Modal>
  );
}
