# Test report

Generated 2026-12-10 by running the commands below. Re-run them to reproduce.

## Backend: `cd backend && npm run coverage`

```
      Coverage enabled with v8
 ✓ tests/app.test.ts > app-level behaviour > returns a JSON 404 for unknown API routes 187ms
 ✓ tests/app.test.ts > app-level behaviour > returns a clear 400 for malformed JSON 7ms
 ✓ tests/app.test.ts > app-level behaviour > returns 413 for an oversized body instead of a server error 8ms
 ✓ tests/auth.test.ts > POST /api/auth/register > creates a user with role "user" and returns a token 179ms
 ✓ tests/auth.test.ts > POST /api/auth/register > ignores a role sent by the client 97ms
 ✓ tests/events.test.ts > events API > authentication and authorisation > rejects requests without a token 196ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > books tickets, stores the booking and decreases seats 209ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects a duplicate email regardless of case 96ms
 ✓ tests/events.test.ts > events API > authentication and authorisation > rejects an invalid token 113ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > allows booking every remaining seat 114ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects tickets = 0 and leaves seats unchanged 101ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects invalid input {"email":"a@example.com","password":"password123"} 5ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects invalid input {"name":"A","email":"not-an-email","password":"password123"} 4ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects invalid input {"name":"A","email":"a@example.com","password":"short"} 4ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects invalid input {"name":"   ","email":"a@example.com","password":"password123"} 6ms
 ✓ tests/events.test.ts > events API > authentication and authorisation > forbids a regular user from POST /api/events 100ms
 ✓ tests/events.test.ts > events API > authentication and authorisation > forbids a regular user from PUT /api/events/1 91ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects tickets = -1 and leaves seats unchanged 111ms
 ✓ tests/auth.test.ts > POST /api/auth/login > returns the user and a token for valid credentials 158ms
 ✓ tests/events.test.ts > events API > authentication and authorisation > forbids a regular user from DELETE /api/events/1 87ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects tickets = 1.5 and leaves seats unchanged 111ms
 ✓ tests/events.test.ts > events API > POST /api/events > creates an event and returns it 112ms
 ✓ tests/events.test.ts > events API > POST /api/events > normalises the event code to upper case 89ms
 ✓ tests/auth.test.ts > POST /api/auth/login > rejects wrong password with the same generic error 142ms
 ✓ tests/auth.test.ts > POST /api/auth/login > rejects unknown email with the same generic error 82ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects tickets = "2" and leaves seats unchanged 113ms
 ✓ tests/auth.test.ts > POST /api/auth/login > rejects a missing password with a validation error 78ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects tickets = null and leaves seats unchanged 100ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects tickets = undefined and leaves seats unchanged 93ms
 ✓ tests/events.test.ts > events API > POST /api/events > rejects a duplicate event code (case-insensitive) 105ms
 ✓ tests/events.test.ts > events API > POST /api/events > rejects missing name 104ms
 ✓ tests/events.test.ts > events API > POST /api/events > rejects unknown category 90ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects more tickets than seats available and leaves seats unchanged 90ms
 ✓ tests/events.test.ts > events API > POST /api/events > rejects negative price 82ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects booking a sold-out event 94ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects booking an event that has started 80ms
 ✓ tests/events.test.ts > events API > POST /api/events > rejects price with fractions of a cent 86ms
 ✓ tests/events.test.ts > events API > POST /api/events > rejects fractional seats 76ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects booking an event that is over 90ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > returns 404 for an unknown event 82ms
 ✓ tests/events.test.ts > events API > POST /api/events > rejects negative seats 83ms
 ✓ tests/events.test.ts > events API > POST /api/events > rejects absurdly high price 97ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > requires authentication 94ms
 ✓ tests/events.test.ts > events API > POST /api/events > rejects absurdly many seats 84ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > never oversells under concurrent requests 103ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > keeps the price paid when the event price changes later 89ms
 ✓ tests/events.test.ts > events API > POST /api/events > rejects invalid date 82ms
 ✓ tests/events.test.ts > events API > POST /api/events > rejects date in the past 84ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/add-seats > adds seats and returns the updated event 94ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/add-seats > is admin only 80ms
 ✓ tests/events.test.ts > events API > GET /api/events > lists only upcoming events, soonest first 84ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/add-seats > rejects seats = 0 103ms
 ✓ tests/events.test.ts > events API > GET /api/events > sorts by start time 100ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > matches name partially and case-insensitively 112ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/add-seats > rejects seats = -5 104ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/add-seats > rejects seats = 2.5 87ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/add-seats > rejects seats = "5" 113ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > filters by venue 97ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > filters by category 145ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/add-seats > rejects seats = undefined 113ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/add-seats > rejects adding an absurd number of seats 87ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > filters by date range (inclusive) 102ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > filters by price range (inclusive) 95ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/add-seats > returns 404 for an unknown event 87ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > combines filters with AND 104ms
 ✓ tests/bookings.test.ts > bookings API > GET /api/bookings/me > returns only the caller's bookings, newest first 204ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > returns every upcoming event when no filter is given 115ms
 ✓ tests/bookings.test.ts > bookings API > GET /api/bookings/me > returns an empty list when the user has no bookings 102ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > never returns past events 116ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > treats LIKE wildcards in text filters literally 116ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/bookings/:id/cancel > cancels the booking and returns its seats 109ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/bookings/:id/cancel > cannot cancel the same booking twice 102ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > rejects invalid filter {"minPrice":"cheap"} 109ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > rejects invalid filter {"category":"circus"} 132ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/bookings/:id/cancel > cannot cancel someone else's booking, even as admin 215ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > rejects invalid filter {"from":"soon"} 94ms
 ✓ tests/events.test.ts > events API > PUT /api/events/:id > updates the given fields and keeps the rest 82ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/bookings/:id/cancel > cannot cancel once the event has started 85ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/bookings/:id/cancel > returns 404 for an unknown booking 86ms
 ✓ tests/events.test.ts > events API > PUT /api/events/:id > allows an event to keep its own code 92ms
 ✓ tests/bookings.test.ts > bookings API > deleting events with bookings > refuses to delete an event that has confirmed bookings 117ms
 ✓ tests/events.test.ts > events API > PUT /api/events/:id > rejects taking another event's code 108ms
 ✓ tests/bookings.test.ts > bookings API > deleting events with bookings > allows deleting once every booking is cancelled 144ms
 ✓ tests/events.test.ts > events API > PUT /api/events/:id > does not allow seats to be edited directly 134ms
 ✓ tests/events.test.ts > events API > PUT /api/events/:id > rejects moving the event into the past 131ms
 ✓ tests/events.test.ts > events API > PUT /api/events/:id > allows editing other fields of an event that has already started 134ms
 ✓ tests/events.test.ts > events API > PUT /api/events/:id > returns 404 for an unknown event 98ms
 ✓ tests/events.test.ts > events API > DELETE /api/events/:id > deletes the event 104ms
 ✓ tests/events.test.ts > events API > DELETE /api/events/:id > returns 404 for an unknown event 86ms
 ✓ tests/events.test.ts > events API > DELETE /api/events/:id > returns 404 for a non-numeric id 94ms
 Test Files  4 passed (4)
      Tests  90 passed (90)
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   99.07 |     97.1 |     100 |   98.95 |                   
 src               |     100 |       50 |     100 |     100 |                   
  app.ts           |     100 |       50 |     100 |     100 | 23                
 src/http          |   94.73 |    94.73 |     100 |   94.28 |                   
  errors.ts        |   90.47 |       90 |     100 |   90.47 | 41-42             
-------------------|---------|----------|---------|---------|-------------------
=============================== Coverage summary ===============================
Statements   : 99.07% ( 215/217 )
Branches     : 97.1% ( 67/69 )
Functions    : 100% ( 54/54 )
Lines        : 98.95% ( 190/192 )
================================================================================
```

## Frontend: `cd frontend && npm test`

```
 ✓ src/lib/rules.test.ts > bookingBlocker > allows a future event with seats 3ms
 ✓ src/lib/rules.test.ts > bookingBlocker > blocks a sold-out event 1ms
 ✓ src/lib/rules.test.ts > bookingBlocker > blocks an event starting now 0ms
 ✓ src/lib/rules.test.ts > canCancel > allows a confirmed booking for a future event 1ms
 ✓ src/lib/rules.test.ts > canCancel > refuses a cancelled booking 0ms
 ✓ src/lib/rules.test.ts > canCancel > refuses once the event has started 0ms
 ✓ src/lib/auth.test.tsx > AuthProvider > keeps a stored session across StrictMode effect re-runs 53ms
 ✓ src/lib/auth.test.tsx > AuthProvider > starts logged out without a stored token 5ms
 ✓ src/App.test.tsx > route guards > sends a guest at / to the login page 220ms
 ✓ src/App.test.tsx > route guards > sends a guest at /bookings to the login page 26ms
 ✓ src/App.test.tsx > route guards > sends a guest at /admin to the login page 34ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > starts at one ticket and shows the total 72ms
 ✓ src/components/EventCard.test.tsx > EventCard > shows the event details 178ms
 ✓ src/components/EventCard.test.tsx > EventCard > calls onBook when Book is clicked 72ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables Book when the event is sold out 12ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables Book when the event has started 11ms
 ✓ src/App.test.tsx > route guards > keeps a regular user out of the admin page and hides its link 37ms
 ✓ src/App.test.tsx > route guards > lets an admin open the admin page 28ms
 ✓ src/App.test.tsx > route guards > sends a logged-in user away from the login page 17ms
 ✓ src/pages/BookingsPage.test.tsx > BookingsPage > shows Cancel only on confirmed bookings for events that have not started 226ms
 ✓ src/pages/BookingsPage.test.tsx > BookingsPage > labels each booking with its status 57ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > updates the total as tickets change 264ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > cannot go below 1 or above the seats available with the buttons 124ms
 ✓ src/pages/BookingsPage.test.tsx > BookingsPage > cancels after confirmation and updates the row 165ms
 ✓ src/pages/BookingsPage.test.tsx > BookingsPage > shows the server error if cancelling fails 139ms
 ✓ src/pages/BookingsPage.test.tsx > BookingsPage > shows an empty state with no bookings 14ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > blocks confirming 0 tickets typed by hand 119ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > blocks confirming 4 tickets typed by hand 127ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > blocks confirming 1.5 tickets typed by hand 161ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > books the chosen number of tickets and shows the confirmation 156ms
 ✓ src/components/BookDialog.test.tsx > BookDialog > shows the server's error and lets the user try again 93ms
 Test Files  6 passed (6)
      Tests  31 passed (31)
```
