# Test report

Generated 2026-12-10 by running the commands below. Re-run them to reproduce.

## Backend: `cd backend && npm run coverage`

```
      Coverage enabled with v8


 Test Files  7 passed (7)
      Tests  114 passed (114)

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   99.18 |    97.59 |     100 |   99.06 |                   
 src               |     100 |     87.5 |     100 |     100 |                   
  app.ts           |     100 |       50 |     100 |     100 | 23                
 src/http          |   95.45 |    95.23 |     100 |   94.87 |                   
  errors.ts        |   90.47 |       90 |     100 |   90.47 | 41-42             
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 99.18% ( 244/246 )
Branches     : 97.59% ( 81/83 )
Functions    : 100% ( 62/62 )
Lines        : 99.06% ( 213/215 )
================================================================================
```

## Frontend: `cd frontend && npm test`

```
 ✓ src/lib/ics.test.ts > bookingRef > pads the booking id 3ms
 ✓ src/lib/ics.test.ts > bookingIcs > is a calendar with one event, using CRLF line endings 1ms
 ✓ src/lib/ics.test.ts > bookingIcs > starts at the event time and lasts two hours, in UTC 1ms
 ✓ src/lib/ics.test.ts > bookingIcs > escapes commas, semicolons and backslashes 1ms
 ✓ src/lib/ics.test.ts > bookingIcs > describes the booking 1ms
 ✓ src/lib/ics.test.ts > bookingIcs > folds lines longer than 75 octets 1ms
 ✓ src/components/Count.test.tsx > Count > shows the number with its label straight away on first render 50ms
 ✓ src/lib/auth.test.tsx > AuthProvider > keeps a stored session across StrictMode effect re-runs 47ms
 ✓ src/lib/auth.test.tsx > AuthProvider > starts logged out without a stored token 5ms
 ✓ src/lib/filters.test.ts > whenRange > this weekend from a Wednesday is the coming Saturday and Sunday 4ms
 ✓ src/lib/filters.test.ts > whenRange > on a Sunday, this weekend is the rest of today 1ms
 ✓ src/lib/filters.test.ts > whenRange > this month runs to the last moment of the month 0ms
 ✓ src/lib/filters.test.ts > whenRange > returns nothing for any time 1ms
 ✓ src/lib/filters.test.ts > whenRange > this month starts at a stable time, so the search query does not change between renders 1ms
 ✓ src/lib/filters.test.ts > toSearchParams > maps the search box to name and keeps sort only when not the default 1ms
 ✓ src/lib/filters.test.ts > toSearchParams > turns custom dates into whole local days 0ms
 ✓ src/lib/filters.test.ts > toSearchParams > lets custom dates win over a quick range 0ms
 ✓ src/lib/filters.test.ts > toSearchParams > applies a quick range 1ms
 ✓ src/components/Count.test.tsx > Count > counts to the new number when it changes 291ms
 ✓ src/components/Modal.test.tsx > Modal > closes on a backdrop click 64ms
 ✓ src/components/Modal.test.tsx > Modal > stays open when a text selection drag ends on the backdrop 11ms
 ✓ src/pages/EventDetailPage.test.tsx > EventDetailPage > says the event was not found for a 404 68ms
 ✓ src/components/EventCard.test.tsx > EventCard > shows the event details 240ms
 ✓ src/components/EventCard.test.tsx > EventCard > links the title to the event page 26ms
 ✓ src/App.test.tsx > route guards > sends a guest at / to the login page 256ms
 ✓ src/App.test.tsx > route guards > sends a guest at /bookings to the login page 27ms
 ✓ src/App.test.tsx > route guards > sends a guest at /admin to the login page 25ms
 ✓ src/components/EventCard.test.tsx > EventCard > calls onBook when Book is clicked 86ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables Book when the event is sold out 18ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables Book when the event has started 15ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > starts at one ticket and shows the total 90ms
 ✓ src/pages/EventDetailPage.test.tsx > EventDetailPage > shows other errors with a retry instead of "not found" 292ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage > asks for the event list once when there are no filters 302ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage > does not show other events as the answer when a search fails 77ms
 ✓ src/App.test.tsx > route guards > keeps a regular user out of the admin page and hides its link 83ms
 ✓ src/App.test.tsx > route guards > lets an admin open the admin page 44ms
 ✓ src/App.test.tsx > route guards > sends a logged-in user away from the login page 29ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > updates the total as tickets change 311ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > cannot go below 1 or above the seats available with the buttons 116ms
 ✓ src/pages/BookingsPage.test.tsx > BookingsPage > sorts bookings into Upcoming, Past and Cancelled tabs with counts 396ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > blocks confirming 0 tickets typed by hand 111ms
 ✓ src/pages/BookingsPage.test.tsx > BookingsPage > shows Cancel only on confirmed bookings for events that have not started 151ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > blocks confirming 4 tickets typed by hand 123ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > blocks confirming 1.5 tickets typed by hand 122ms
 ✓ src/pages/BookingsPage.test.tsx > BookingsPage > cancels after confirmation and updates the row 220ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > books the chosen number of tickets and shows the confirmation 119ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > shows the server's error and lets the user try again 70ms
 ✓ src/pages/BookingsPage.test.tsx > BookingsPage > shows the server error if cancelling fails 136ms
 ✓ src/pages/BookingsPage.test.tsx > BookingsPage > shows an empty state with no bookings 16ms
 ✓ src/lib/rules.test.ts > bookingBlocker > allows a future event with seats 4ms
 ✓ src/lib/rules.test.ts > bookingBlocker > blocks a sold-out event 0ms
 ✓ src/lib/rules.test.ts > bookingBlocker > blocks an event starting now 0ms
 ✓ src/lib/rules.test.ts > canCancel > allows a confirmed booking for a future event 1ms
 ✓ src/lib/rules.test.ts > canCancel > refuses a cancelled booking 0ms
 ✓ src/lib/rules.test.ts > canCancel > refuses once the event has started 0ms
 Test Files  12 passed (12)
      Tests  55 passed (55)
```
