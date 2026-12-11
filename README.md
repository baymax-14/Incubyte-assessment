# Stub — Event Ticket Booking System

A full-stack app for browsing events, booking tickets and managing events. Users register, search upcoming concerts, conferences, sports and theatre, book tickets and cancel their bookings. Admins create, edit and delete events and add seats.

Built test-first for the Incubyte TDD kata. The requirements are in [PRD.md](PRD.md).

**Live demo:** [incubyte-assessment-dusky.vercel.app](https://incubyte-assessment-dusky.vercel.app) (frontend on Vercel). The API is at [incubyte-assessment-8v7k.onrender.com](https://incubyte-assessment-8v7k.onrender.com/api/events) (Render). Render's free plan sleeps after 15 minutes without visits, so the first request can take about a minute, and the demo data resets whenever it restarts. See [Deploying](#deploying).

![Home page](docs/screenshots/events.jpg)

## Features

- **Auth:** register and log in with JWT. Passwords are hashed with bcrypt. Everyone registers as a regular user; the admin account is created by the seed script. Login takes the same time whether or not the email exists, 5 failed logins for an email from one address block it for 15 minutes, every request checks the user still exists (and uses their current role), and the server refuses to start with a weak `JWT_SECRET`.
- **Events:** list upcoming events, and search by name, venue, category, date range and price range. Quick tabs for this weekend and this month, sorting by date or price, and a "Next up" card with a live countdown. Filters combine and stay in the URL.
- **Event page:** each event has its own page with the photo, details, cancellation rule and a ticket picker.
- **Booking:** choose a number of tickets. The total uses the price at the time of booking. Seats can never go negative, even with requests at the same moment. The Book button is disabled when an event is sold out or has started. After booking you get a ticket with a booking reference and an "Add to calendar" (.ics) download.
- **My bookings:** bookings sorted into Upcoming, Past and Cancelled tabs. Cancel confirmed bookings before the event starts, which returns the seats.
- **Admin:** create, edit and delete events, and add seats. Events can have an optional photo URL. A stats row shows upcoming events, tickets sold, active bookings and revenue, with tickets sold per event. Event codes are unique. An event with confirmed bookings can't be deleted.
- **Motion:** the booking ticket prints out and its reference is stamped on, event photos morph from the card into the event page (View Transitions), seat counts tick down after a booking, and tabs and dialogs ease into place. Buttons give a small press, the home page's photo drifts as you scroll past it, and the footer's big "Stub" rises into place as you reach the bottom (GSAP ScrollTrigger). With "reduce motion" turned on, movement is replaced by simple fades.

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
| Frontend | React 19, Vite, Tailwind CSS 4, React Router, GSAP ScrollTrigger (scroll-linked motion) |
| Tests | Vitest and Supertest (API), Vitest and Testing Library (UI), Playwright (end-to-end) |

## Running locally

Requirements: **Node.js 22+** and npm. No database server is needed.

### 1. Backend

```powershell
cd backend
npm install
copy .env.example .env
```

Edit `backend/.env`: set `JWT_SECRET` to a long random string (at least 32 characters; the server refuses the example value), and set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (8+ characters). One way to make a secret:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Then:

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

Open http://localhost:5173. Vite forwards `/api` requests to the backend, so no extra setup is needed (`frontend/.env.example` is only for an API on another address). Log in with the admin email and password from `.env`, or register a new user.

### Tests

```powershell
cd backend; npm test
```

```powershell
cd frontend; npm test
```

`npm run coverage` in `backend` prints the coverage table. The latest results are in [docs/TEST_REPORT.md](docs/TEST_REPORT.md): **117 backend tests** (99% statement coverage) and **60 frontend tests**, all passing.

One end-to-end test drives the real app in a browser: it registers a new user, books two tickets, finds them in My bookings, cancels, and checks the seats go back on sale. It starts its own API (port 4100, fresh seeded database) and serves the production build (port 5174), so it doesn't touch your development data. The first time, install the browser:

```powershell
cd frontend; npx playwright install chromium
```

```powershell
cd frontend; npm run e2e
```

## Deploying

The API runs on Render and the frontend on Vercel. Both read their settings from the repo:

- **Backend (Render):** `render.yaml` describes the service. It installs from `backend/`, runs the seed, then starts the API. Render's free plan has no permanent disk, so the database starts fresh on every deploy or wake-up from sleep: the admin and demo events come back, and visitors' accounts and bookings are cleared. The free service also sleeps after 15 minutes without visits, so the first request after that takes about a minute.
- **Frontend (Vercel):** project root `frontend/`, with `VITE_API_URL` set to the Render address. `frontend/vercel.json` sends every page address to the app, so links like `/events/3` open directly.

| Setting | Where | Value |
|---|---|---|
| `JWT_SECRET` | Render | generated by Render |
| `TRUST_PROXY` | Render | `1`, so login limits see each visitor's address rather than Render's proxy |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Render | your choice (password 8+ characters) |
| `CORS_ORIGIN` | Render | the Vercel address, e.g. `https://stub.vercel.app` |
| `VITE_API_URL` | Vercel | the Render address, e.g. `https://stub-api.onrender.com` |

## API

All routes except auth need `Authorization: Bearer <token>`.

| Method | Path | Who |
|---|---|---|
| POST | `/api/auth/register` | anyone |
| POST | `/api/auth/login` | anyone |
| GET | `/api/events` | user |
| GET | `/api/events/search?name=&venue=&category=&from=&to=&minPrice=&maxPrice=&sort=` (`sort`: `date`, `price_asc`, `price_desc`) | user |
| GET | `/api/events/:id` | user |
| GET | `/api/events/stats` | admin |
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
    server.ts, config.ts   starts the API from .env settings
    secret.ts              refuses weak JWT secrets
    seed.ts                admin account and demo events
    db.ts                  SQLite schema
    auth/                  register and login
    events/                event CRUD, search, add seats
    bookings/              book, list, cancel
    http/                  errors, auth middleware, id parsing
  tests/                   API tests, one fresh database and a fixed clock per test
frontend/
  src/
    lib/                   API client, auth context, booking rules, formatting
    components/            EventCard, TicketPicker, BookingTicket, EventForm, Modal…
    pages/                 Auth, Events, Event page, My bookings, Admin
  e2e/                     Playwright test for the full booking journey
docs/                      test report and screenshots
prompts/                   exported chat history with Claude
```

Design choices:

- **Injected clock:** `createApp({ now })` lets tests move time forward. This is how "event has started" and "can't cancel after start" are tested without waiting.
- **Booking can't oversell:** seats are taken with `UPDATE … SET seats = seats - n WHERE seats >= n` inside a transaction, so the database refuses to oversell rather than the code checking first.
- **Money:** prices are stored as integer cents. The API takes and returns decimal amounts with at most 2 decimal places.
- **Seats:** they change only through add-seats, booking and cancelling. `PUT /events/:id` rejects `seatsAvailable`, so the count can't drift from the bookings.

## Screenshots

| | |
|---|---|
| ![Login](docs/screenshots/login.jpg) | ![Event list](docs/screenshots/events-list.jpg) |
| ![Event page](docs/screenshots/event-detail.jpg) | ![Booking confirmation](docs/screenshots/booked.jpg) |
| ![My bookings](docs/screenshots/my-bookings.jpg) | ![Admin](docs/screenshots/admin.jpg) |
| ![Mobile](docs/screenshots/mobile.jpg) | |

## My AI Usage

### Tools used

- **Claude Code (Claude Opus 5.5)** in the Claude desktop app.
- **Google Stitch** for visual inspiration: I generated mockups of a home page and an event page and shared them, with a few concert-site screenshots, as references for the redesign. No Stitch code was copied; Claude rebuilt the look in the existing components.
- **Unsplash** photos for the demo events (free Unsplash licence).

### How I used it

- **Requirements:** Claude read the assessment PDF and wrote [PRD.md](PRD.md). The PRD turns the brief into numbered business rules, an endpoint table, a test checklist and a list of open questions with assumptions, such as how admins are created and whether events with bookings can be deleted.
- **TDD on the backend:** for each feature (auth, events, bookings), Claude wrote the failing API tests first and committed them, then wrote the code to make them pass and committed that, then refactored (for example, extracting `toCents` and `parseId`). The `test:` / `feat:` / `refactor:` commits show this.
- **Frontend:** Claude built the React pages and the visual design. It then tested the app in a browser: registering, booking, cancelling, logging in as admin, the duplicate-code error and the mobile layout. Two real bugs came out of that. A React StrictMode effect logged users out on reload, and the modal closed itself straight away. Both were fixed, and the logout bug got a regression test.
- **Review:** Claude reviewed the whole repo, found three edge cases (editing an event that has started, no upper limit on prices and seats, a 500 error for oversized request bodies) and fixed them test-first. It also added frontend tests for the booking dialog, My Bookings and the route guards. After the redesign, a second review of the frontend found eight more issues, the worst a filter that re-sent the search request in an endless loop; each was fixed with a test.
- **Redesign:** from my Stitch mockups and reference images, Claude rebuilt the UI in a concert-poster style (Anton headlines, dark photo hero, date blocks), and added the event page, booking ticket with calendar export, booking tabs, admin stats and event photos. The new backend parts (photo URL, sorting, stats) were written test-first like the rest. I chose to skip a seat map, since the brief defines booking by ticket count at one price.
- **Motion:** Claude added the ticket print and stamp, the photo morph into the event page, counting seat numbers and sliding tab underlines, with a reduced-motion fallback, and checked the timings in the browser. Later it swept the home page for places where motion would help (rejecting most of them), then added press feedback, the hero photo fade and drift, and the footer wordmark rise with GSAP ScrollTrigger.
- **Later reviews:** a frontend review found pages opening at the old scroll position, the event list loading twice and stale results after a failed search. A backend review found a login timing leak, no check on the example JWT secret, and a 500 error for tokens of deleted users. I spotted the admin page jumping on load; the follow-up review traced it, found the same jump on the home page on phones, and fixed both. Every fix came with a test written first.
- **End-to-end test:** a Playwright test runs the whole booking journey in a real browser. To check it really guards the app, Claude broke the seat return on cancel on purpose and confirmed the test failed.
- **Docs:** this README, the test report and the screenshots.

Every AI-assisted commit has a `Co-Authored-By` trailer. The full chat history is in [`prompts/`](prompts/).

### Reflection

The biggest change was speed. With Claude Code doing the typing, the backend, the frontend and both test suites came together far faster than I could have built them by hand, and the test-first commits kept a clear record of each step.

Speed alone didn't make it good, though. The first version worked but looked plain, so I set the design direction myself and gave it reference designs to work from. I also didn't take the code on trust. I asked for page-by-page and then frontend and backend reviews, read each finding and decided what to fix, and read through the code and tests it wrote. Those reviews caught real problems that the passing tests had missed, such as a login timing leak and stale search results.

My takeaway: the AI is a fast pair of hands, but I still own the direction and the final check.
