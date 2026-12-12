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

This repository contains the frontend only. Run the compatible REST API separately using the backend project's documented setup and point `VITE_API_URL` at it. The API must implement the event, booking, authentication, validation, cancellation, and admin rules described in the assessment.

## Deployment

The project is suitable for Vercel or Netlify as a Vite SPA. Use the build command `npm run build`, publish the generated `dist` directory, and configure the `VITE_API_URL` environment variable for the deployed backend. Add a history fallback so `/login`, `/register`, `/my-bookings`, and `/admin` resolve to the SPA entry point.

## Screenshots

- Dashboard: _add final dashboard screenshot here_
- Booking modal: _add booking screenshot here_
- My bookings: _add bookings screenshot here_
- Admin studio: _add admin screenshot here_

## Test report

The test suite covers booking-count validation, sold-out and started button states, live booking totals, cancellation visibility rules, and authentication/admin route guards. Run `npm run test` to execute the Vitest and React Testing Library suite. Run `npm run typecheck` and `npm run build` for static and production verification.

## My AI Usage

I used the Bolt AI assistant to help turn the assessment brief into an implementation plan, establish the page and API boundaries, generate initial React and TypeScript structure, write focused UI tests, and troubleshoot type-checking issues. I reviewed each generated result against the API contract, kept the browser as the only data client, and made the final product decisions around the visual language, responsive behavior, validation messages, loading states, and accessibility.

AI was most useful for quickly exploring the shape of the application and identifying edge cases such as past events, sold-out inventory, duplicate event codes, and cancellation eligibility. I still verified the behavior with tests and static checks rather than treating generated code as automatically correct. The main tradeoff was that AI accelerated repetitive UI and test setup while requiring careful review to keep the code aligned with the exact external API contract and to avoid adding an unrequested backend.

The raw prompt export supplied with this assessment remains in the `prompts/` directory.
