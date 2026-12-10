import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { api } from '../lib/api';
import { useLoad } from '../lib/useLoad';
import { formatDate, formatPrice, formatTime } from '../lib/format';
import { bookingBlocker } from '../lib/rules';
import type { Booking } from '../lib/types';
import { Container } from '../components/Layout';
import { TicketPicker } from '../components/TicketPicker';
import { BookingTicket } from '../components/BookingTicket';
import { DateBlock, EventImage, categoryLabel } from '../components/ui';
import { EmptyState, Notice } from '../components/Notice';

export function EventDetailPage() {
  const id = Number(useParams().id);
  const { data: event, error, reload } = useLoad(() => api.getEvent(id), [id]);
  const [booking, setBooking] = useState<Booking | null>(null);

  if (error) {
    return (
      <Container className="py-16">
        <EmptyState title="Event not found">
          <Link to="/" className="font-semibold text-ink underline underline-offset-4">
            Back to events
          </Link>
        </EmptyState>
      </Container>
    );
  }
  if (!event) return <div className="h-[28rem] animate-pulse bg-night" aria-label="Loading event" />;

  const blocker = bookingBlocker(event);

  return (
    <>
      <section className="on-dark bg-night pb-12 text-white">
        <Container className="pt-6">
          <Link to="/" className="text-sm text-night-muted hover:text-white">
            ← All events
          </Link>
          <div className="mt-6 grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <EventImage
              src={event.imageUrl}
              category={event.category}
              alt={event.name}
              className="h-64 w-full rounded-md border border-white/10 lg:col-span-5 lg:h-80"
            />
            <div className="grid gap-5 lg:col-span-7">
              <div className="flex flex-wrap gap-1.5">
                <span className="pill border-white/25 text-night-muted">{categoryLabel(event.category)}</span>
                <span className="pill border-white/25 text-night-muted">{event.venue}</span>
              </div>
              <h1 className="headline text-5xl text-balance md:text-7xl">{event.name}</h1>
              <div className="flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-4">
                  <DateBlock iso={event.startsAt} dark />
                  <div>
                    <div className="font-semibold">{event.venue}</div>
                    <div className="text-sm text-night-muted">Starts {formatTime(event.startsAt)}</div>
                  </div>
                </div>
                <div className="hidden h-10 w-px bg-night-line sm:block" />
                <div>
                  <div className="text-sm text-night-muted">Ticket price</div>
                  <div className="font-display text-3xl tabular-nums">{formatPrice(event.ticketPrice)}</div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <Container className="grid items-start gap-10 py-12 lg:grid-cols-12 lg:gap-12 lg:py-16">
        <div className="grid gap-10 lg:col-span-7">
          {blocker && <Notice>{blocker === 'Sold out' ? 'This event is sold out.' : 'This event has already started, so it can no longer be booked.'}</Notice>}
          <section className="grid gap-8 sm:grid-cols-2">
            <Info title="When">{formatDate(event.startsAt)}</Info>
            <Info title="Where">{event.venue}</Info>
            <Info title="Tickets">
              {event.seatsAvailable === 0 ? 'None left.' : `${event.seatsAvailable} left at ${formatPrice(event.ticketPrice)} each.`}
            </Info>
            <Info title="Cancelling">
              Cancel from My bookings any time before the event starts. Your seats go straight back on sale.
            </Info>
          </section>
          <p className="text-sm text-muted">Event code {event.code}</p>
        </div>

        <aside className="rounded-lg border border-outline bg-surface p-6 lg:sticky lg:top-6 lg:col-span-5" aria-labelledby="your-tickets">
          <h2 id="your-tickets" className="headline mb-5 text-3xl">
            {booking ? "You're going" : 'Your tickets'}
          </h2>
          {booking ? (
            <BookingTicket booking={booking} />
          ) : (
            <TicketPicker
              event={event}
              onBooked={(b) => {
                setBooking(b);
                reload();
              }}
            />
          )}
        </aside>
      </Container>
    </>
  );
}

function Info({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5 border-t border-ink pt-3">
      <h3 className="headline text-xl">{title}</h3>
      <p className="text-muted">{children}</p>
    </div>
  );
}
