# Passage — Event Ticket Booking System

Passage is a responsive single-page ticket booking frontend for discovering events, reserving seats, managing personal bookings, and administering the event calendar. It is built with React, Vite, TypeScript, Tailwind CSS, TanStack Router, and an external REST API.

## What is included

- Email/password registration and login with JWT persistence.
- Auth-aware navigation with protected customer and admin areas.
- Event discovery dashboard with debounced search, category, date, venue, and price filters.
- Accessible booking modal with whole-number validation and live totals.
- Booking history with cancellation confirmation and status feedback.
- Admin event table with create, edit, delete, and add-seats actions.
- Loading skeletons, empty states, server error messages, responsive layouts, focus states, and success/error toasts.

## Local setup

### Frontend

1. Install Node.js 20 or newer.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env`.
4. Set `VITE_API_URL` to the base URL of the running backend. The default is `http://localhost:5000`.
5. Start the frontend with the project's normal Vite development command.

The frontend expects the API contract from the assessment, including `/api/auth`, `/api/events`, and `/api/bookings` routes. The browser client adds the stored JWT as a Bearer token and sends visitors to login when the API returns 401.

### Backend

The backend REST API lives in `backend/` (Express + TypeScript + SQLite via `node:sqlite`).

1. `cd backend`
2. Install dependencies with `npm install`.
3. Copy `backend/.env.example` to `backend/.env` (optional; defaults to `PORT=5000`, `CORS_ORIGIN=http://localhost:8080`, and `DATABASE_PATH=./data/events.sqlite`).
4. Start the API server with `npm run dev`.

On first startup, the backend seeds sample upcoming events and a default admin account (`admin@passage.app` / `admin1234`).

## Deployment

The project includes `vercel.json` and `netlify.toml` for deploying to Vercel or Netlify. Use the build command `npm run build` and configure the `VITE_API_URL` environment variable to point to your deployed backend API. Nitro automatically detects Vercel and Netlify build environments and outputs the corresponding deployment bundle.

## Screenshots

- Dashboard: _add final dashboard screenshot here_
- Booking modal: _add booking screenshot here_
- My bookings: _add bookings screenshot here_
- Admin studio: _add admin screenshot here_

## Test report

The test suite covers booking-count validation, sold-out and started button states, live booking totals, cancellation visibility rules, `bookedAt` display, and authentication/admin route guards. Run `npm run test` to execute the Vitest and React Testing Library suite. Run `npm run typecheck`, `npm run lint`, and `npm run build` for static and production verification.

Latest local verification:

- Frontend `npm run test`: **6 test files passed, 13 tests passed** (`booking-rules.test.ts`, `route-guards.test.tsx`, `EventCard.test.tsx`, `BookModal.test.tsx`, `BookingsPage.test.tsx`, `app-routing.test.tsx`).
- Backend `cd backend && npm run test`: **1 test file passed, 5 tests passed** (`tests/api.test.ts`).
- `npm run typecheck` (frontend & backend): passed with 0 errors.
- `npm run lint`: passed with 0 errors.
- `npm run build`: client, SSR, and Nitro production bundles built successfully.

## My AI Usage

I used the Bolt AI assistant to help turn the assessment brief into an implementation plan, establish the page and API boundaries, generate initial React and TypeScript structure, write focused UI tests, and troubleshoot type-checking issues. I reviewed each generated result against the API contract, kept the browser as the only data client, and made the final product decisions around the visual language, responsive behavior, validation messages, loading states, and accessibility.

AI was most useful for quickly exploring the shape of the application and identifying edge cases such as past events, sold-out inventory, duplicate event codes, and cancellation eligibility. I still verified the behavior with tests and static checks rather than treating generated code as automatically correct. The main tradeoff was that AI accelerated repetitive UI and test setup while requiring careful review to keep the code aligned with the exact external API contract and to avoid adding an unrequested backend.

The raw prompt export supplied with this assessment remains in the `prompts/` directory.
