# Test report

Generated 2026-12-11 by running the commands below. Re-run them to reproduce.

## Backend: `cd backend && npm run coverage`

```
      Coverage enabled with v8


 Test Files  7 passed (7)
      Tests  117 passed (117)

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   98.85 |     96.8 |     100 |   99.12 |                   
 src               |     100 |    83.33 |     100 |     100 |                   
  app.ts           |     100 |       50 |     100 |     100 | 23                
 src/auth          |   97.91 |    95.23 |     100 |     100 |                   
  auth.service.ts  |   97.61 |    95.23 |     100 |     100 | 78                
 src/http          |   95.45 |    95.23 |     100 |   94.87 |                   
  errors.ts        |   90.47 |       90 |     100 |   90.47 | 41-42             
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 98.85% ( 258/261 )
Branches     : 96.8% ( 91/94 )
Functions    : 100% ( 61/61 )
Lines        : 99.12% ( 226/228 )
================================================================================
```

## Frontend: `cd frontend && npm test`

```
 ✓ src/components/Count.test.tsx > Count > shows the number with its label straight away on first render 72ms
 ✓ src/lib/auth.test.tsx > AuthProvider > keeps a stored session across StrictMode effect re-runs 72ms
 ✓ src/lib/auth.test.tsx > AuthProvider > starts logged out without a stored token 12ms
 ✓ src/components/Modal.test.tsx > Modal > closes on a backdrop click 100ms
 ✓ src/components/Modal.test.tsx > Modal > stays open when a text selection drag ends on the backdrop 16ms
 ✓ src/components/Count.test.tsx > Count > counts to the new number when it changes 301ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > starts at one ticket and shows the total 155ms
 ✓ src/components/EventForm.test.tsx > EventForm > explains a past date in plain words and does not submit 666ms
 ✓ src/components/EventForm.test.tsx > EventForm > still saves an event that has started when its date is left unchanged 65ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > updates the total as tickets change 761ms
 ✓ src/pages/EventDetailPage.test.tsx > EventDetailPage > says the event was not found for a 404 100ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage > asks for the event list once when there are no filters 768ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage > keeps space for the Next up card while events load, so the page does not jump 42ms
 ✓ src/pages/AdminPage.test.tsx > AdminPage > keeps the stat boxes in place while the numbers load, so the table does not jump 448ms
 ✓ src/pages/AdminPage.test.tsx > AdminPage > shows a dash, not 0, for tickets sold when the numbers fail to load 141ms
 ✓ src/components/EventCard.test.tsx > EventCard > shows the event details 494ms
 ✓ src/components/EventCard.test.tsx > EventCard > links the title to the event page 43ms
 ✓ src/pages/EventsPage.test.tsx > EventsPage > does not show other events as the answer when a search fails 179ms
 ✓ src/pages/EventDetailPage.test.tsx > EventDetailPage > shows other errors with a retry instead of "not found" 430ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > cannot go below 1 or above the seats available with the buttons 332ms
 ✓ src/components/EventCard.test.tsx > EventCard > calls onBook when Book is clicked 118ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables Book when the event is sold out 27ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables Book when the event has started 25ms
 ✓ src/App.test.tsx > route guards > sends a guest at / to the login page 413ms
 ✓ src/App.test.tsx > route guards > sends a guest at /bookings to the login page 38ms
 ✓ src/App.test.tsx > route guards > sends a guest at /admin to the login page 33ms
 ✓ src/App.test.tsx > route guards > keeps a regular user out of the admin page and hides its link 131ms
 ✓ src/App.test.tsx > route guards > lets an admin open the admin page 51ms
 ✓ src/App.test.tsx > route guards > sends a logged-in user away from the login page 42ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > blocks confirming 0 tickets typed by hand 158ms
 ✓ src/pages/BookingsPage.test.tsx > BookingsPage > sorts bookings into Upcoming, Past and Cancelled tabs with counts 707ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > blocks confirming 4 tickets typed by hand 142ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > blocks confirming 1.5 tickets typed by hand 137ms
 ✓ src/pages/BookingsPage.test.tsx > BookingsPage > shows Cancel only on confirmed bookings for events that have not started 173ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > books the chosen number of tickets and shows the confirmation 122ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > shows the server's error and lets the user try again 92ms
 ✓ src/pages/BookingsPage.test.tsx > BookingsPage > cancels after confirmation and updates the row 252ms
 ✓ src/pages/BookingsPage.test.tsx > BookingsPage > shows the server error if cancelling fails 143ms
 ✓ src/pages/BookingsPage.test.tsx > BookingsPage > shows an empty state with no bookings 16ms
 ✓ src/lib/ics.test.ts > bookingRef > pads the booking id 4ms
 ✓ src/lib/ics.test.ts > bookingIcs > is a calendar with one event, using CRLF line endings 2ms
 ✓ src/lib/ics.test.ts > bookingIcs > starts at the event time and lasts two hours, in UTC 1ms
 ✓ src/lib/ics.test.ts > bookingIcs > escapes commas, semicolons and backslashes 1ms
 ✓ src/lib/ics.test.ts > bookingIcs > describes the booking 1ms
 ✓ src/lib/ics.test.ts > bookingIcs > folds lines longer than 75 octets 2ms
 ✓ src/lib/filters.test.ts > whenRange > this weekend from a Wednesday is the coming Saturday and Sunday 6ms
 ✓ src/lib/filters.test.ts > whenRange > on a Sunday, this weekend is the rest of today 2ms
 ✓ src/lib/filters.test.ts > whenRange > this month runs to the last moment of the month 1ms
 ✓ src/lib/filters.test.ts > whenRange > returns nothing for any time 1ms
 ✓ src/lib/filters.test.ts > whenRange > this month starts at a stable time, so the search query does not change between renders 2ms
 ✓ src/lib/filters.test.ts > toSearchParams > maps the search box to name and keeps sort only when not the default 1ms
 ✓ src/lib/filters.test.ts > toSearchParams > turns custom dates into whole local days 1ms
 ✓ src/lib/filters.test.ts > toSearchParams > lets custom dates win over a quick range 0ms
 ✓ src/lib/filters.test.ts > toSearchParams > applies a quick range 1ms
 ✓ src/lib/rules.test.ts > bookingBlocker > allows a future event with seats 5ms
 ✓ src/lib/rules.test.ts > bookingBlocker > blocks a sold-out event 1ms
 ✓ src/lib/rules.test.ts > bookingBlocker > blocks an event starting now 1ms
 ✓ src/lib/rules.test.ts > canCancel > allows a confirmed booking for a future event 1ms
 ✓ src/lib/rules.test.ts > canCancel > refuses a cancelled booking 0ms
 ✓ src/lib/rules.test.ts > canCancel > refuses once the event has started 1ms
 Test Files  14 passed (14)
      Tests  60 passed (60)
```
