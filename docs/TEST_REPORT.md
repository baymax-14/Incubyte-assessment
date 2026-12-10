# Test report

Generated 2026-12-10 by running the commands below. Re-run them to reproduce.

## Backend: `cd backend && npm run coverage`

```
      Coverage enabled with v8
 ✓ tests/app.test.ts > app-level behaviour > returns a JSON 404 for unknown API routes 177ms
 ✓ tests/app.test.ts > app-level behaviour > returns a clear 400 for malformed JSON 6ms
 ✓ tests/auth.test.ts > POST /api/auth/register > creates a user with role "user" and returns a token 176ms
 ✓ tests/auth.test.ts > POST /api/auth/register > ignores a role sent by the client 94ms
 ✓ tests/events.test.ts > events API > authentication and authorisation > rejects requests without a token 194ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > books tickets, stores the booking and decreases seats 201ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects a duplicate email regardless of case 89ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects invalid input {"email":"a@example.com","password":"password123"} 8ms
 ✓ tests/events.test.ts > events API > authentication and authorisation > rejects an invalid token 104ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > allows booking every remaining seat 115ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects invalid input {"name":"A","email":"not-an-email","password":"password123"} 7ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects invalid input {"name":"A","email":"a@example.com","password":"short"} 7ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects invalid input {"name":"   ","email":"a@example.com","password":"password123"} 4ms
 ✓ tests/events.test.ts > events API > authentication and authorisation > forbids a regular user from POST /api/events 115ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects tickets = 0 and leaves seats unchanged 107ms
 ✓ tests/events.test.ts > events API > authentication and authorisation > forbids a regular user from PUT /api/events/1 112ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects tickets = -1 and leaves seats unchanged 112ms
 ✓ tests/events.test.ts > events API > authentication and authorisation > forbids a regular user from DELETE /api/events/1 101ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects tickets = 1.5 and leaves seats unchanged 112ms
 ✓ tests/auth.test.ts > POST /api/auth/login > returns the user and a token for valid credentials 198ms
 ✓ tests/events.test.ts > events API > POST /api/events > creates an event and returns it 121ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects tickets = "2" and leaves seats unchanged 113ms
 ✓ tests/auth.test.ts > POST /api/auth/login > rejects wrong password with the same generic error 185ms
 ✓ tests/auth.test.ts > POST /api/auth/login > rejects unknown email with the same generic error 99ms
 ✓ tests/events.test.ts > events API > POST /api/events > normalises the event code to upper case 99ms
 ✓ tests/auth.test.ts > POST /api/auth/login > rejects a missing password with a validation error 102ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects tickets = null and leaves seats unchanged 108ms
 ✓ tests/events.test.ts > events API > POST /api/events > rejects a duplicate event code (case-insensitive) 112ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects tickets = undefined and leaves seats unchanged 112ms
 ✓ tests/events.test.ts > events API > POST /api/events > rejects missing name 123ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects more tickets than seats available and leaves seats unchanged 116ms
 ✓ tests/events.test.ts > events API > POST /api/events > rejects unknown category 109ms
 ✓ tests/events.test.ts > events API > POST /api/events > rejects negative price 94ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects booking a sold-out event 110ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects booking an event that has started 86ms
 ✓ tests/events.test.ts > events API > POST /api/events > rejects price with fractions of a cent 99ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects booking an event that is over 98ms
 ✓ tests/events.test.ts > events API > POST /api/events > rejects fractional seats 114ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > returns 404 for an unknown event 112ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > requires authentication 112ms
 ✓ tests/events.test.ts > events API > POST /api/events > rejects negative seats 107ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > never oversells under concurrent requests 108ms
 ✓ tests/events.test.ts > events API > POST /api/events > rejects invalid date 126ms
 ✓ tests/events.test.ts > events API > POST /api/events > rejects date in the past 91ms
 ✓ tests/events.test.ts > events API > GET /api/events > lists only upcoming events, soonest first 114ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > keeps the price paid when the event price changes later 124ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/add-seats > adds seats and returns the updated event 103ms
 ✓ tests/events.test.ts > events API > GET /api/events > sorts by start time 113ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/add-seats > is admin only 112ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/add-seats > rejects seats = 0 104ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > matches name partially and case-insensitively 125ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/add-seats > rejects seats = -5 113ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > filters by venue 125ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/add-seats > rejects seats = 2.5 107ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > filters by category 122ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > filters by date range (inclusive) 107ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/add-seats > rejects seats = "5" 116ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/add-seats > rejects seats = undefined 84ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > filters by price range (inclusive) 96ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/add-seats > returns 404 for an unknown event 119ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > combines filters with AND 124ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > returns every upcoming event when no filter is given 108ms
 ✓ tests/bookings.test.ts > bookings API > GET /api/bookings/me > returns only the caller's bookings, newest first 185ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > never returns past events 93ms
 ✓ tests/bookings.test.ts > bookings API > GET /api/bookings/me > returns an empty list when the user has no bookings 92ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/bookings/:id/cancel > cancels the booking and returns its seats 93ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > treats LIKE wildcards in text filters literally 112ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/bookings/:id/cancel > cannot cancel the same booking twice 108ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > rejects invalid filter {"minPrice":"cheap"} 111ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > rejects invalid filter {"category":"circus"} 143ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/bookings/:id/cancel > cannot cancel someone else's booking, even as admin 251ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > rejects invalid filter {"from":"soon"} 141ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/bookings/:id/cancel > cannot cancel once the event has started 123ms
 ✓ tests/events.test.ts > events API > PUT /api/events/:id > updates the given fields and keeps the rest 119ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/bookings/:id/cancel > returns 404 for an unknown booking 118ms
 ✓ tests/events.test.ts > events API > PUT /api/events/:id > allows an event to keep its own code 119ms
 ✓ tests/bookings.test.ts > bookings API > deleting events with bookings > refuses to delete an event that has confirmed bookings 122ms
 ✓ tests/events.test.ts > events API > PUT /api/events/:id > rejects taking another event's code 127ms
 ✓ tests/bookings.test.ts > bookings API > deleting events with bookings > allows deleting once every booking is cancelled 121ms
 ✓ tests/events.test.ts > events API > PUT /api/events/:id > does not allow seats to be edited directly 111ms
 ✓ tests/events.test.ts > events API > PUT /api/events/:id > rejects moving the event into the past 108ms
 ✓ tests/events.test.ts > events API > PUT /api/events/:id > returns 404 for an unknown event 88ms
 ✓ tests/events.test.ts > events API > DELETE /api/events/:id > deletes the event 93ms
 ✓ tests/events.test.ts > events API > DELETE /api/events/:id > returns 404 for an unknown event 138ms
 ✓ tests/events.test.ts > events API > DELETE /api/events/:id > returns 404 for a non-numeric id 138ms
 Test Files  4 passed (4)
      Tests  85 passed (85)
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   99.05 |    96.92 |     100 |   98.92 |                   
 src               |     100 |       50 |     100 |     100 |                   
  app.ts           |     100 |       50 |     100 |     100 | 23                
 src/http          |   94.28 |    94.11 |     100 |   93.75 |                   
  errors.ts        |   88.88 |     87.5 |     100 |   88.88 | 37-38             
-------------------|---------|----------|---------|---------|-------------------
=============================== Coverage summary ===============================
Statements   : 99.05% ( 209/211 )
Branches     : 96.92% ( 63/65 )
Functions    : 100% ( 54/54 )
Lines        : 98.92% ( 184/186 )
================================================================================
```

## Frontend: `cd frontend && npm test`

```
 ✓ src/lib/rules.test.ts > bookingBlocker > allows a future event with seats 3ms
 ✓ src/lib/rules.test.ts > bookingBlocker > blocks a sold-out event 1ms
 ✓ src/lib/rules.test.ts > bookingBlocker > blocks an event starting now 0ms
 ✓ src/lib/rules.test.ts > canCancel > allows a confirmed booking for a future event 0ms
 ✓ src/lib/rules.test.ts > canCancel > refuses a cancelled booking 0ms
 ✓ src/lib/rules.test.ts > canCancel > refuses once the event has started 0ms
 ✓ src/lib/auth.test.tsx > AuthProvider > keeps a stored session across StrictMode effect re-runs 58ms
 ✓ src/lib/auth.test.tsx > AuthProvider > starts logged out without a stored token 8ms
 ✓ src/components/EventCard.test.tsx > EventCard > shows the event details 135ms
 ✓ src/components/EventCard.test.tsx > EventCard > calls onBook when Book is clicked 51ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables Book when the event is sold out 16ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables Book when the event has started 13ms
 Test Files  3 passed (3)
      Tests  12 passed (12)
```
