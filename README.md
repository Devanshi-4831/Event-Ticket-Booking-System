# ShowSpot — Full-Stack MERN Event Ticket Booking System

A full-stack **Event Management & Ticket Booking System** built with **MongoDB, Express, React, and Node.js**, structured into three independent packages:

- `backend/` — RESTful Express + Mongoose API with JWT login/registration, Gmail OTP password reset, safe seat booking (prevents overbooking), and API test scripts.
- `frontend/` — User-facing React + Vite SPA (`Home`, `All Events`, `Event Details & Booking`, `My Tickets`, `Wishlist`, and printable Digital Ticket PDF).
- `admin/` — Separate Admin Panel React + Vite SPA (`Dashboard`, `Events & Seats`, `All Bookings`, `Registered Users`, `Event/User Details`, and Category management).

---

## Prerequisites

- **Node.js** v18+ (tested with v22.23.1)
- **MongoDB** running locally on `mongodb://127.0.0.1:27017`

---

## Setup & Running Locally

### 1. Backend API (`http://localhost:5000`)

```powershell
cd backend
npm install
npm run seed   # Seeds Admin, Demo User, and 6 upcoming events
npm run dev
```

Copy `backend/.env.example` to `backend/.env` and configure `MONGODB_URI`, `JWT_SECRET`, and `SMTP_*` if needed.

### 2. User Frontend (`http://localhost:5173`)

```powershell
cd frontend
npm install
npm run dev
```

### 3. Admin Panel (`http://localhost:5174`)

```powershell
cd admin
npm install
npm run dev
```

---

## Demo Credentials

- **Admin Panel (`http://localhost:5174`)**: `admin@showspot.com` / `admin123`
- **Demo User (`http://localhost:5173`)**: `aarav@showspot.com` / `user123`

---

## Key REST API Endpoints

- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, `GET /api/auth/wishlist`, `POST /api/auth/wishlist/:eventId`, `GET /api/auth/users` (Admin)
- **Events**: `GET /api/events`, `GET /api/events/search`, `GET /api/events/:id`, `POST /api/events` (Admin), `PUT /api/events/:id` (Admin), `DELETE /api/events/:id` (Admin), `POST /api/events/:id/add-seats` (Admin), `GET /api/events/:id/bookings` (Admin)
- **Bookings**: `POST /api/events/:id/book`, `GET /api/bookings/me`, `GET /api/bookings/all` (Admin), `POST /api/bookings/:id/cancel`

---

## Running Tests

```powershell
cd backend
npm test
```

### Test Report

Executed via `node --test tests/*.test.js` against MongoDB (`127.0.0.1:27017`):

```text
> showspot-backend@1.0.0 test
> node --test tests/*.test.js

TAP version 13
# Subtest: Full Event Ticket Booking API flow & business rules
ok 1 - Full Event Ticket Booking API flow & business rules
  ---
  duration_ms: 611.2986
  type: 'test'
  ...
# Subtest: Unit: formatUser strips sensitive fields and generateToken signs valid JWT
ok 2 - Unit: formatUser strips sensitive fields and generateToken signs valid JWT
  ---
  duration_ms: 42.8105
  type: 'test'
  ...
# Subtest: Auth API: register validation, duplicate email rejection, login & JWT guard
ok 3 - Auth API: register validation, duplicate email rejection, login & JWT guard
  ---
  duration_ms: 421.8635
  type: 'test'
  ...
# Subtest: Bookings API: ticket rules, past events, ownership, cancellation & seat restoration
ok 4 - Bookings API: ticket rules, past events, ownership, cancellation & seat restoration
  ---
  duration_ms: 543.8586
  type: 'test'
  ...
# Subtest: Events API: CRUD, unique eventCode, search filters, upcoming-only & add-seats
ok 5 - Events API: CRUD, unique eventCode, search filters, upcoming-only & add-seats
  ---
  duration_ms: 747.2813
  type: 'test'
  ...
1..5
# tests 5
# pass 5
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 2374.8179
```

**Test Suites Included:**
- `backend/tests/api.test.js` — End-to-end API flow (auth, admin event creation, duplicate code rejection, booking, cancellation, and add-seats).
- `backend/tests/auth.test.js` — Unit checks for `formatUser` and `generateToken`, registration validation, duplicate email handling, login, password hashing, and JWT middleware protection.
- `backend/tests/events.test.js` — Admin CRUD, unique `eventCode` enforcement on create/update, upcoming-only listing, multi-criteria search (`category`, `venue`, `dateRange`, `priceRange`), and `add-seats` validation.
- `backend/tests/bookings.test.js` — Ticket count validation (`0`, negative, non-integer), past event blocking, atomic seat deduction, total price calculation, ownership check on cancellation, seat restoration, and double-cancellation prevention.

---

## Screenshots

### User Application (`frontend/`)
- **Home Page & Hero Carousel**  
  ![Home Page](./docs/screenshots/01-home-page.jpg)
- **All Events & Search Filters**  
  ![All Events](./docs/screenshots/02-all-events.jpg)
- **Protected My Tickets Gate (Login / Register Prompt)**  
  ![My Tickets Auth Gate](./docs/screenshots/03-my-tickets-auth-gate.jpg)
- **My Tickets, QR Pass & Cancellation**  
  ![My Tickets Passes](./docs/screenshots/04-my-tickets-passes.jpg)

### Admin Panel (`admin/`)
- **Admin Dashboard**  
  ![Admin Dashboard](./docs/screenshots/05-admin-dashboard.jpg)
- **Event Management & Seats**  
  ![Admin Events and Seats](./docs/screenshots/06-admin-events-seats.jpg)
- **Customer Bookings**  
  ![Admin Bookings](./docs/screenshots/07-admin-bookings.jpg)
- **Event Details & Attendees**  
  ![Admin Event Details](./docs/screenshots/08-admin-event-details.jpg)
- **Registered User Details & Bookings**  
  ![Admin User Details](./docs/screenshots/09-admin-user-details.jpg)

---

## My AI Usage

### AI Tools Used
- **Antigravity (Google DeepMind Agentic Coding Assistant / Gemini)** — Used inside the IDE for architecture planning, API/frontend scaffolding, test generation, UI refinement, and debugging.

### How I Used AI
- **Backend Architecture & Modular Refactoring:** Used AI to structure the Express + Mongoose backend into clean feature modules (`auth`, `events`, `bookings`, `users`) with centralized error handling (`ApiError`, `asyncHandler`) and middleware (`protect`, `adminOnly`).
- **Business Rules & Test Generation:** Collaborated with AI to write automated `node:test` suites covering authentication, unique event codes, atomic seat updates (`findOneAndUpdate` with `$gte` seat guard), past-event blocking, and idempotent booking cancellations.
- **Frontend & Admin UI Polish:** Used AI to iterate on responsive CSS layouts across desktop, tablet, and mobile viewports, dark/light theming, interactive search/filter controls, printable digital tickets, and the separate Admin Panel SPA.
- **Debugging & Verification:** Used AI to diagnose issues such as state persistence across page refreshes, form/modal resets on navigation, and responsive grid wrapping on smaller screens.

### Reflection on Workflow Impact
- AI significantly accelerated repetitive boilerplate setup (CRUD routes, validation checks, and responsive CSS breakpoints) and allowed me to focus more time on verifying edge cases, data consistency between the User Frontend and Admin Panel, and end-to-end business rules.
- Every AI-generated change was reviewed, tested locally against MongoDB and Vite production builds, and adjusted manually to match the exact project requirements.

---

## AI Chat History

Complete, unedited session logs are stored in the [`prompts/`](./prompts/) directory at the repository root (with sensitive credentials redacted).
