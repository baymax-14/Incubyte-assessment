# PRD: Event Ticket Booking System

Source: *TDD Kata: Event Ticket Booking System* (Incubyte assessment PDF).
Status: Implemented · Date: 2026-12-10

---

## 1. Summary

A full-stack web app where users browse and search upcoming events, book tickets, and cancel their own bookings, and where admins manage events and seat capacity. The work is judged as much on **process** (TDD, clean code, commit history, transparent AI use) as on the product.

## 2. Goals

1. Working REST API with JWT auth, a real (non in-memory) database, and every endpoint in §6.
2. React + Tailwind SPA covering every user and admin flow in §7.
3. All business rules in §5 enforced on the server and covered by tests.
4. Visible Red → Green → Refactor commit history, high meaningful test coverage.
5. Submission package complete (§10).

### Non-goals

Payments, email/notifications, seat maps (specific seat selection), refunds beyond returning seats, multi-tenant/organizer roles, password reset, social login.

## 3. Users & roles

| Role | Can do |
|---|---|
| **Visitor** (not logged in) | Register, log in. |
| **User** | View/search upcoming events, book tickets, view own bookings, cancel own bookings. |
| **Admin** | Everything a User can, plus create / update / delete events and add seats. |

All event and booking endpoints are protected (valid JWT required).

## 4. Data model

**User**
| Field | Notes |
|---|---|
| id | unique |
| name | required |
| email | required, unique, case-insensitive |
| passwordHash | bcrypt (never returned by the API) |
| role | `user` \| `admin`, default `user` |
| createdAt | |

**Event**
| Field | Notes |
|---|---|
| id | unique |
| code | required, **unique** (e.g. `CONC-2027-001`) |
| name | required |
| venue | required |
| category | `concert` \| `conference` \| `sports` \| `theatre` |
| startsAt | date-time (stored UTC) |
| ticketPrice | ≥ 0, stored as integer minor units or decimal (no floats) |
| seatsAvailable | integer ≥ 0 |
| createdAt / updatedAt | |

**Booking**
| Field | Notes |
|---|---|
| id | unique |
| userId | FK → User |
| eventId | FK → Event |
| tickets | integer ≥ 1 |
| totalPrice | `ticketPrice at booking time × tickets` (snapshot, not recomputed) |
| bookedAt | date-time of booking |
| status | `confirmed` \| `cancelled` |
| cancelledAt | nullable |

## 5. Business rules

| ID | Rule | Rejection |
|---|---|---|
| BR-1 | **Unique event code.** Creating or updating an event with a code used by another event is rejected. | `409 Conflict`, clear message |
| BR-2 | **Ticket count** must be a whole number ≥ 1 and ≤ seats available. Seats available must **not** change on rejection. | `400` (not integer / < 1), `409` (exceeds seats) |
| BR-3 | **No past events.** An event whose start date-time has passed cannot be booked. | `400`/`409`, clear message |
| BR-4 | **Booking record.** Each successful booking stores user, event, tickets, total price (snapshot), booked-at, status `confirmed`. | — |
| BR-5 | **Cancellation** only by the booking's owner, only before the event starts. Marks `cancelled`, returns tickets to seats available. | `403` not owner, `400`/`409` event started |
| BR-6 | **No double cancel.** A cancelled booking cannot be cancelled again (seats must not be returned twice). | `409` |
| BR-7 | **Atomic booking.** Seat decrement and booking insert happen in one transaction with a conditional update (`seats_available >= n`) so concurrent bookings can never oversell. | `409` |
| BR-8 | **Add seats** amount must be a whole number ≥ 1. | `400` |

Error response shape (all errors): `{ "error": { "code": "EVENT_CODE_TAKEN", "message": "..." } }`.

## 6. API (RESTful, JSON)

Auth header: `Authorization: Bearer <jwt>`. `401` if missing/invalid, `403` if role is insufficient.

### Auth
| Method | Path | Body | Success |
|---|---|---|---|
| POST | `/api/auth/register` | `{ name, email, password }` | `201` `{ user, token }` |
| POST | `/api/auth/login` | `{ email, password }` | `200` `{ user, token }` |

Validation: valid email, password min length (8), duplicate email → `409`, bad credentials → `401` (same message for unknown email and wrong password).

### Events (protected)
| Method | Path | Who | Notes |
|---|---|---|---|
| POST | `/api/events` | Admin | Create. BR-1. `201` |
| GET | `/api/events` | Any user | **Upcoming** events only (`startsAt > now`), sorted by date ascending |
| GET | `/api/events/search` | Any user | Query: `name`, `venue` (partial, case-insensitive), `category`, `from`, `to` (date range), `minPrice`, `maxPrice`. Filters combine with AND |
| PUT | `/api/events/:id` | Admin | Update details. BR-1. `404` if missing |
| DELETE | `/api/events/:id` | Admin | `204`. See open question Q3 |

### Bookings (protected)
| Method | Path | Who | Body | Notes |
|---|---|---|---|---|
| POST | `/api/events/:id/book` | Any user | `{ "tickets": 2 }` | BR-2, BR-3, BR-4, BR-7. `201` booking |
| POST | `/api/events/:id/add-seats` | Admin | `{ "seats": 50 }` | BR-8. Returns updated event |
| GET | `/api/bookings/me` | Any user | — | Own bookings incl. event summary, newest first |
| POST | `/api/bookings/:id/cancel` | Owner | — | BR-5, BR-6. Returns updated booking |

## 7. Frontend (SPA)

Tech: **HTML5, CSS3, Tailwind, React** (Vite). Responsive (mobile → desktop), accessible (labels, focus states, keyboard use, contrast).

| Screen | Requirements |
|---|---|
| Register / Login | Forms with inline validation and server error display; token stored and sent on requests; logout. |
| Events dashboard (home) | Grid/list of upcoming events: name, category, venue, date-time, price, seats left. Loading, empty and error states. |
| Search & filter | Name/venue text, category select, date range, price range; reflected in URL query; clear-filters. |
| Book | "Book" on each event opens ticket-count picker (1 … seats available) showing total price. **Disabled** when sold out or event has started, with a visible reason. Success feedback updates seats shown. |
| My Bookings | List of own bookings: event, tickets, total, booked-at, status. "Cancel" only on `confirmed` bookings whose event hasn't started; confirm dialog. |
| Admin | Create / edit / delete event forms (delete with confirm), "Add seats" action. Admin UI hidden from non-admins and routes guarded (server still enforces). |

## 8. Technical decisions (proposed)

| Area | Choice | Why |
|---|---|---|
| Backend | Node.js + TypeScript + Express | Allowed option; shares language with frontend |
| Database | SQLite file via better-sqlite3 | Real DB with zero install for reviewers; transactions for BR-7. (Changed from PostgreSQL: none was available locally.) |
| Data access | Plain SQL in services, schema created on startup | Small schema; no ORM codegen step. (Changed from Prisma.) |
| Auth | JWT (HS256, expiry e.g. 1 h) + bcrypt | Spec requires token auth |
| Validation | zod | One schema per request body/query |
| Backend tests | Vitest + Supertest against a fresh SQLite database per test | API-level tests with an injected clock |
| Frontend | React + Vite + Tailwind + React Router | Spec requirement |
| Frontend tests | Vitest + React Testing Library | Component behaviour (disabled Book, cancel visibility) |
| Layering | routes → services | Services hold the business rules; routes only map HTTP |
| Admin bootstrap | Seed script creates an admin from env vars | Avoids "register as admin" hole (see Q1) |

Config via `.env` (`DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`); `.env.example` committed, real `.env` not.

## 9. Process requirements

- **TDD:** failing test commit → passing implementation commit → refactor commit, especially for backend rules in §5.
- **Commits:** small, frequent, descriptive (`test:`, `feat:`, `refactor:` prefixes).
- **AI co-authorship:** every AI-assisted commit ends with two blank lines then `Co-authored-by: <AI tool> <...@users.noreply.github.com>`.
- **Clean code:** SOLID, clear naming, comments explaining *why*.
- **Fresh repo:** first commit dated after receiving the assessment; no reuse of earlier katas; no copied code.

## 10. Deliverables / Definition of done

- [ ] Public GitHub repo **or** verified `git bundle` (`git bundle create <full-name>.bundle --all`, then `git bundle verify`).
- [ ] `README.md` with: project explanation, local setup for backend + frontend, screenshots, **"My AI Usage"** section (tools used, how, reflection).
- [ ] Test report (coverage output) committed or linked.
- [ ] `prompts/` folder with **raw, unedited** AI chat exports for every session (redact only credentials, personal info, local paths).
- [ ] Every rule in §5 has passing tests; every endpoint in §6 has happy-path and failure tests.
- [ ] Every screen in §7 works against the real API.
- [ ] (Optional) Live deployment link (e.g. Vercel frontend + Render/Railway backend + managed Postgres).

## 11. Test checklist (backend, minimum)

- Register: success, duplicate email, invalid input. Login: success, wrong password, unknown email.
- Protected routes: no token → 401, user on admin route → 403.
- Event create/update: success, duplicate code → 409 (both create **and** update), invalid fields.
- List returns only upcoming events; search by each filter and combined.
- Book: success decrements seats and stores correct total; tickets = 0, -1, 1.5, "2", > seats → rejected with seats unchanged; past event → rejected; concurrent bookings never oversell.
- Price snapshot: changing event price after booking does not change booking total.
- Add seats: success, invalid amount, non-admin.
- Cancel: owner success returns seats; non-owner → 403; already cancelled → 409; event started → rejected.
- My bookings returns only the caller's bookings.

## 12. Open questions (assumptions taken until answered)

| # | Question | Assumption |
|---|---|---|
| Q1 | How does an admin account get created? | Seeded from env vars; register always creates `user`. |
| Q2 | Is `GET /api/events` public or protected? | Protected, as the PDF lists it under "Events (Protected)". |
| Q3 | Deleting an event that has confirmed bookings? | Reject with `409` while any confirmed booking exists (keeps booking history); allowed once all are cancelled. |
| Q4 | Can an admin update `seatsAvailable` directly via PUT? | No — seats change only via `add-seats`, bookings and cancellations, keeping counts consistent. |
| Q5 | Can an event's date be moved into the past on update? | No — reject with `400`. |
| Q6 | Is there a per-user or per-booking ticket limit? | No limit beyond seats available. |
