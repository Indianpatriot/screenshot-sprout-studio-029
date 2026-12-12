Build a React + Vite + TypeScript + Tailwind CSS single-page app: "Event Ticket Booking System" frontend. Do NOT use Supabase/Lovable Cloud/any built-in backend. All data comes from an external REST API at import.meta.env.VITE_API_URL (default http://localhost:5000). Use a central api client (axios or fetch wrapper) that attaches `Authorization: Bearer <jwt>` from localStorage and redirects to /login on 401.

DESIGN: modern, polished, fully responsive (mobile-first), dark/light friendly, cards with subtle shadows, gradient hero, skeleton loaders, toasts for success/error, empty states, accessible (labels, focus states, aria). Clean component structure (pages/, components/, hooks/, api/, types/, context/). Add short meaningful comments and clear naming.

PAGES / ROUTES
1. /register, /login: forms with validation (name, email, password). On success store token + user {id, name, email, role: "user"|"admin"} in AuthContext.
2. / (Dashboard): grid of upcoming events (GET /api/events). Each card: name, event code, venue, category badge, date/time, price, seats left. "Book" button opens a modal with a ticket-count input (integer, min 1, max seats available) showing live total price, then POST /api/events/:id/book {tickets}. Disable Book button (with tooltip) if seatsAvailable === 0 (Sold Out badge) or event datetime has already passed (Started/Ended badge). Show server error messages in toast.
3. Search & filter bar on dashboard: name, venue, category (concert, conference, sports, theatre), date range, min/max price. Calls GET /api/events/search with query params (name, venue, category, startDate, endDate, minPrice, maxPrice), debounced, with a clear-filters button.
4. /my-bookings (protected): GET /api/bookings/me. List shows event name, tickets, total price, booked-at, status badge (confirmed/cancelled). "Cancel" button (confirm dialog) only on confirmed bookings whose event hasn't started -> POST /api/bookings/:id/cancel. Refresh list + seats after.
5. /admin (protected, role === "admin" only; route guard + hide nav link otherwise): table of all events with Add, Edit, Delete (confirm), and "Add Seats" (modal, integer >=1 -> POST /api/events/:id/add-seats {seats}). Add/Edit form fields: code (unique), name, venue, category (select), dateTime (datetime-local), price, seatsAvailable. Display server validation errors (e.g., duplicate event code) clearly on the form. Endpoints: POST /api/events, PUT /api/events/:id, DELETE /api/events/:id.

API CONTRACT (assume exactly):
- POST /api/auth/register {name,email,password} ; POST /api/auth/login {email,password} -> {token, user}
- Event: {id, code, name, venue, category, dateTime (ISO), price, seatsAvailable}
- Booking: {id, event: Event, tickets, totalPrice, bookedAt, status: "confirmed"|"cancelled"}
- Errors: {message: string} with proper HTTP codes.

EXTRAS
- Navbar with auth-aware links, user menu, logout.
- Client-side validation mirroring business rules (tickets whole number >=1 and <= seats; no booking past events).
- Add Vitest + React Testing Library with meaningful tests (BookModal validation, button disabled states, auth guard, cancel visibility logic).
- Provide a .env.example, and a README.md with: project explanation, local setup (frontend + how to point to backend), screenshots placeholder, test report section, and a detailed "My AI Usage" section (tools used, how, reflection).
- Create a `prompts/` folder at repo root (leave raw exports there; do not summarise).
- Make it deployable on Vercel/Netlify.