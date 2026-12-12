# Passage — Event Ticket Booking System

Passage is a full-stack Event Ticket Booking System built for discovering upcoming live experiences, reserving tickets in INR (`₹`), managing personal bookings, and administering the event calendar.

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, TanStack Router, and Sonner toasts (`src/`).
- **Backend**: Node.js, TypeScript, Express 5, Zod, `bcryptjs`, JWT (`jsonwebtoken`), and persistent SQLite via `node:sqlite` (`backend/`).

---

## Project Overview & Business Rules

Passage implements the complete Event Ticket Booking System specification:

- **JWT Authentication**:
  - Users can register (`POST /api/auth/register`) and sign in (`POST /api/auth/login`).
  - The frontend stores the JWT and user profile (`id`, `name`, `email`, `role: "user" | "admin"`) in `localStorage` via `AuthContext`.
  - A centralized API client (`src/api/client.ts`) attaches `Authorization: Bearer <jwt>` to every request and automatically clears auth and redirects to `/login` on `401`.
- **Event Discovery & Filtering**:
  - Authenticated users view all upcoming events (`GET /api/events`) and filter with debounced search (`GET /api/events/search`) by **name**, **venue**, **category** (`concert`, `conference`, `sports`, `theatre`), **date range**, and **min/max price**.
  - Cards display `Sold out` / `Started` badges and disable booking (with descriptive tooltips) when `seatsAvailable === 0` or the event start time has passed.
- **Transactional Ticket Booking**:
  - `POST /api/events/:id/book` enforces whole-number ticket counts (`>= 1` and `<= seatsAvailable`), rejects past events, atomically decrements `seatsAvailable` inside a SQLite `BEGIN IMMEDIATE` transaction, and records `totalPrice` at booking time.
- **Personal Bookings & Cancellation**:
  - `/my-bookings` (`GET /api/bookings/me`) lists each booking with event details, ticket count, total paid (`₹`), `bookedAt` timestamp, and `confirmed` / `cancelled` status badge.
  - `POST /api/bookings/:id/cancel` is available only to the booking owner, only for `confirmed` bookings, and only before the event starts. Cancelling atomically marks the booking `cancelled`, returns the tickets to `seatsAvailable`, and prevents double cancellation.
- **Admin Studio (`/admin`)**:
  - Protected by both frontend route guards (`ProtectedRoute adminOnly`) and backend middleware (`requireAdmin`).
  - Admins can create (`POST /api/events`), edit (`PUT /api/events/:id`), delete (`DELETE /api/events/:id`), and add seats (`POST /api/events/:id/add-seats`) with server-side duplicate event code validation (`409 Conflict`).

---

## Local Setup

### Prerequisites

- **Node.js 22+** (v24 recommended; `backend/` uses Node's built-in `node:sqlite` module)
- **npm 10+**

### 1. Backend Setup (`http://localhost:5000`)

```bash
cd backend
npm install
```

Optionally copy `backend/.env.example` to `backend/.env` to customize configuration:

```env
PORT=5000
JWT_SECRET=passage-dev-secret-change-in-production
DATABASE_PATH=./data/events.sqlite
CORS_ORIGIN=http://localhost:8080
```

Start the backend API server:

```bash
npm run dev
```

On first startup, the backend creates the SQLite database file on disk (`backend/data/events.sqlite`) and seeds:

- **Default Admin Account**: `admin@passage.app` / `admin1234` (`Aarav Sharma`)
- **Sample Upcoming Events** (priced in INR `₹`):
  - `EVT-001` — *Arijit Singh Live in Concert* (DY Patil Stadium, Mumbai)
  - `EVT-002` — *Bengaluru Tech & AI Summit* (BIEC, Bengaluru)
  - `EVT-003` — *Mumbai vs Chennai Derby* (Wankhede Stadium, Mumbai)
  - `EVT-004` — *Mughal-e-Azam: The Musical* (NCPA Jamshed Bhabha Theatre, Mumbai)

### 2. Frontend Setup (`http://localhost:8080`)

In a second terminal from the repository root:

```bash
npm install
```

Copy `.env.example` to `.env` (defaults to `http://localhost:5000`):

```env
VITE_API_URL=http://localhost:5000
```

Start the Vite development server:

```bash
npm run dev
```

Open `http://localhost:8080` in your browser. You can register a new user account on `/register` or sign in as the seeded admin (`admin@passage.app` / `admin1234`) on `/login`.

---

## Deployment

- `vercel.json` and `netlify.toml` are included at the repository root configured with `npm run build`.
- Configure the `VITE_API_URL` environment variable in Vercel/Netlify to point to your deployed backend API URL.
- Deploy `backend/` to any Node.js 22+ host (e.g., Render, Railway, Fly.io) with `PORT`, `JWT_SECRET`, `DATABASE_PATH`, and `CORS_ORIGIN` configured.

---

## Screenshots

### Sign In (`/login`)
![Passage Sign In Page](docs/screenshots/login.png)

### Event Discovery Dashboard (`/`)
![Passage Event Discovery Dashboard](docs/screenshots/dashboard.png)

### Ticket Booking Modal
![Passage Ticket Booking Modal](docs/screenshots/book-modal.png)

### My Bookings (`/my-bookings`)
![Passage My Bookings Page](docs/screenshots/my-bookings.png)

### Admin Studio (`/admin`)
![Passage Admin Studio Page](docs/screenshots/admin.png)

---

## Test Report

Both frontend and backend include automated Vitest test suites:

- **Frontend** (`npm run test` from repo root):
  - **6 test files passed, 13 tests passed**
  - Covers `booking-rules.test.ts` (ticket count validation, sold-out/started status, cancel eligibility), `BookModal.test.tsx` (client-side validation and live `₹` total calculation), `EventCard.test.tsx` (disabled states for sold-out/started events), `BookingsPage.test.tsx` (`bookedAt` rendering and conditional Cancel button visibility), `route-guards.test.tsx` (auth and admin role guards), and `app-routing.test.tsx`.
- **Backend** (`cd backend && npm run test`):
  - **1 test file passed, 5 tests passed** (`tests/api.test.ts` with Supertest against isolated SQLite databases)
  - Covers registration, duplicate email rejection (`409`), login (`200`/`401`), unauthenticated blocking (`401`), admin role enforcement (`403`), unique event codes (`409`), `add-seats`, `/api/events/search` filters, past-event booking rejection (`400`), fractional/over-capacity ticket rejection (`400`), transactional seat decrements, cancellation ownership (`403`), seat restoration, and double-cancellation prevention (`400`).
- **Static & Production Checks**:
  - `npm run typecheck` (frontend & `backend/`): 0 errors
  - `npm run lint`: 0 errors
  - `npm run build`: client, SSR, and Nitro production bundles built successfully

---

## My AI Usage

### Tools Used
- **Lovable / Bolt AI Assistant**: Used during the initial frontend scaffolding to establish the React + TypeScript + TanStack Router + Tailwind CSS structure, responsive UI components, and initial Vitest setup.
- **Gemini (Antigravity)**: Used to audit the frontend against every assessment requirement, complete missing UI behaviors, design and build the Express + TypeScript + SQLite backend with TDD integration tests, localize the app to INR (`₹`) and Indian events, capture browser verification screenshots, and finalize documentation.

### How I Used Them
1. **Frontend Completion & Hardening**: Audited all routes and components against the API contract; added missing `bookedAt` display on `/my-bookings`, explicit `Sold out` / `Started` status badges on `EventCard`, server error toasts in `BookModal`, `useEffect`-based route redirects, and `BookingsPage.test.tsx`.
2. **Backend Architecture & TDD**: Designed the `backend/` Express + `node:sqlite` service with `BEGIN IMMEDIATE` transactions for bookings and cancellations, Zod request validation, JWT auth middleware, and a Supertest suite verifying every business rule.
3. **Browser & Full-Stack Verification**: Ran the live frontend and backend together in the browser to verify `/register`, `/login`, event booking, `/my-bookings`, and `/admin`, catching edge cases such as unauthenticated `/api/events` fetches prior to redirect and Prettier CRLF formatting differences on Windows.

### Reflection
Using AI assistants significantly accelerated boilerplate creation, edge-case test generation, and cross-stack verification. However, every generated piece still required careful review against the exact API contract and business rules—such as ensuring `node:sqlite` transactions were atomic, keeping `prompts/` raw exports intact, and verifying real browser behavior end-to-end rather than relying solely on unit tests.

The raw prompt exports supplied with this assessment are preserved in the `prompts/` directory.
