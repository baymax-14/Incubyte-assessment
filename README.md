# Stub — Event Ticket Booking System

A full-stack app for browsing events, booking tickets and managing events. Users register, search upcoming concerts, conferences, sports and theatre, book tickets and cancel their bookings. Admins create, edit and delete events and add seats.

Built test-first for the Incubyte TDD kata. The requirements are in [PRD.md](PRD.md).

![Events dashboard](docs/screenshots/events.jpg)

## Features

- **Auth:** register and log in with JWT. Passwords are hashed with bcrypt. Everyone registers as a regular user; the admin account is created by the seed script.
- **Events:** list upcoming events, and search by name, venue, category, date range and price range. Filters combine and stay in the URL.
- **Booking:** choose a number of tickets. The total uses the price at the time of booking. Seats can never go negative, even with requests at the same moment. The Book button is disabled when an event is sold out or has started.
- **My bookings:** see your bookings and their status. Cancel confirmed bookings before the event starts, which returns the seats.
- **Admin:** create, edit and delete events, and add seats. Event codes are unique. An event with confirmed bookings can't be deleted.

### Business rules (all enforced on the server and tested)

| Rule | Result when broken |
|---|---|
| Event codes are unique (case-insensitive) on create and update | `409 EVENT_CODE_TAKEN` |
| Ticket count is a whole number from 1 to seats available; seats stay unchanged on failure | `400 VALIDATION_ERROR` / `409 NOT_ENOUGH_SEATS` |
| Events that have started can't be booked | `409 EVENT_STARTED` |
| A booking stores user, event, tickets, total price (price × tickets at booking time), booked-at and status | — |
| Only the owner can cancel, only before the event starts, and only once; cancelling returns the seats | `403 NOT_BOOKING_OWNER` / `409 EVENT_STARTED` / `409 ALREADY_CANCELLED` |

Every error uses the same shape: `{ "error": { "code": "...", "message": "..." } }`.

## Tech stack

| | |
|---|---|
| Backend | Node.js 22, TypeScript, Express 5, zod, jsonwebtoken, bcryptjs |
| Database | SQLite through better-sqlite3 (a file on disk, created on first run) |
| Frontend | React 19, Vite, Tailwind CSS 4, React Router |
| Tests | Vitest and Supertest (API), Vitest and Testing Library (UI) |

## Running locally

Requirements: **Node.js 22+** and npm. No database server is needed.

### 1. Backend

```powershell
cd backend
npm install
copy .env.example .env
```

Edit `backend/.env`: set `JWT_SECRET` to a long random string, and set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (8+ characters). Then:

```powershell
npm run seed
```

```powershell
npm run dev
```

`npm run seed` creates the admin account and adds demo events to an empty database. `npm run dev` starts the API on http://localhost:4000.

### 2. Frontend (in a second terminal)

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Vite forwards `/api` requests to the backend, so no extra setup is needed. Log in with the admin email and password from `.env`, or register a new user.

### Tests

```powershell
cd backend; npm test
```

```powershell
cd frontend; npm test
```

`npm run coverage` in `backend` prints the coverage table. The latest results are in [docs/TEST_REPORT.md](docs/TEST_REPORT.md): **90 backend tests** (99% statement coverage) and **31 frontend tests**, all passing.

## API

All routes except auth need `Authorization: Bearer <token>`.

| Method | Path | Who |
|---|---|---|
| POST | `/api/auth/register` | anyone |
| POST | `/api/auth/login` | anyone |
| GET | `/api/events` | user |
| GET | `/api/events/search?name=&venue=&category=&from=&to=&minPrice=&maxPrice=` | user |
| POST | `/api/events` | admin |
| PUT | `/api/events/:id` | admin |
| DELETE | `/api/events/:id` | admin |
| POST | `/api/events/:id/book` `{ "tickets": 2 }` | user |
| POST | `/api/events/:id/add-seats` `{ "seats": 50 }` | admin |
| GET | `/api/bookings/me` | user |
| POST | `/api/bookings/:id/cancel` | booking owner |

## Project layout

```
backend/
  src/
    app.ts                 wires routes, auth guard and error handler (takes db, secret and clock)
    db.ts                  SQLite schema
    auth/                  register and login
    events/                event CRUD, search, add seats
    bookings/              book, list, cancel
    http/                  errors, auth middleware, id parsing
  tests/                   API tests, one fresh database and a fixed clock per test
frontend/
  src/
    lib/                   API client, auth context, booking rules, formatting
    components/            EventCard, BookDialog, Filters, EventForm, Modal…
    pages/                 Auth, Events, My bookings, Admin
```

Design choices:

- **Injected clock:** `createApp({ now })` lets tests move time forward. This is how "event has started" and "can't cancel after start" are tested without waiting.
- **Booking can't oversell:** seats are taken with `UPDATE … SET seats = seats - n WHERE seats >= n` inside a transaction, so the database refuses to oversell rather than the code checking first.
- **Money:** prices are stored as integer cents. The API takes and returns decimal amounts with at most 2 decimal places.
- **Seats:** they change only through add-seats, booking and cancelling. `PUT /events/:id` rejects `seatsAvailable`, so the count can't drift from the bookings.

## Screenshots

| | |
|---|---|
| ![Login](docs/screenshots/login.jpg) | ![Book dialog](docs/screenshots/book-dialog.jpg) |
| ![My bookings](docs/screenshots/my-bookings.jpg) | ![Admin](docs/screenshots/admin.jpg) |
| ![Duplicate event code error](docs/screenshots/admin-duplicate-code.jpg) | ![Mobile](docs/screenshots/mobile.jpg) |

## My AI Usage

### Tools used

- **Claude Code (Claude Opus 5.5)** in the Claude desktop app.

### How I used it

- **Requirements:** Claude read the assessment PDF and wrote [PRD.md](PRD.md). The PRD turns the brief into numbered business rules, an endpoint table, a test checklist and a list of open questions with assumptions, such as how admins are created and whether events with bookings can be deleted.
- **TDD on the backend:** for each feature (auth, events, bookings), Claude wrote the failing API tests first and committed them, then wrote the code to make them pass and committed that, then refactored (for example, extracting `toCents` and `parseId`). The `test:` / `feat:` / `refactor:` commits show this.
- **Frontend:** Claude built the React pages and the visual design. It then tested the app in a browser: registering, booking, cancelling, logging in as admin, the duplicate-code error and the mobile layout. Two real bugs came out of that. A React StrictMode effect logged users out on reload, and the modal closed itself straight away. Both were fixed, and the logout bug got a regression test.
- **Review:** Claude reviewed the whole repo, found three edge cases (editing an event that has started, no upper limit on prices and seats, a 500 error for oversized request bodies) and fixed them test-first. It also added frontend tests for the booking dialog, My Bookings and the route guards.
- **Docs:** this README and the test report.

Every AI-assisted commit has a `Co-Authored-By` trailer. The full chat history is in [`prompts/`](prompts/).

### Reflection

> _TODO (write this in your own words): how AI changed your workflow, what you checked or changed yourself, where it helped most and where you had to step in._
