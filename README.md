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
