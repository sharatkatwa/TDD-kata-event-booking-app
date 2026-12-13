# Eventra — Event Ticket Booking System

A full-stack Event Ticket Booking System built for the **Incubyte TDD Kata** following **Test-Driven Development (Red-Green-Refactor)**, modular architecture, and strict business-rule enforcement.

Users can register, log in with JWT authentication, browse upcoming events, filter/search events, book tickets atomically, and view or cancel their bookings. Admins can manage event inventory (create, update, soft-delete, upload cover images via ImageKit, and add seats) from a dedicated Admin Dashboard.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Core Business Rules](#core-business-rules)
- [API Endpoints](#api-endpoints)
- [Local Setup & Running](#local-setup--running)
- [Admin Seeding](#admin-seeding)
- [Deployment (Frontend on Vercel)](#deployment-frontend-on-vercel)
- [Screenshots](#screenshots)
- [Test Report](#test-report)
- [My AI Usage](#my-ai-usage)

---

## Tech Stack

### Backend (`server/`)
- **Runtime & Language:** Node.js, TypeScript (`NodeNext` ESM)
- **Framework:** Express 5
- **Database & ORM:** PostgreSQL, Prisma 8 (`@prisma/orm-postgres`, `pg`)
- **Auth & Security:** `bcrypt`, `jsonwebtoken` (JWT Bearer auth & RBAC middleware), `cors`
- **Media Upload Signing:** `imagekit` SDK (backend-signed upload parameters)
- **Testing:** Vitest, Supertest, `@vitest/coverage-v8`

### Frontend (`client/`)
- **Framework & Build:** React 19, Vite 8
- **Styling:** Tailwind CSS v4 (Eventra design system)
- **Routing:** React Router v8 (data routing with `ProtectedRoute`, `GuestRoute`, and `AdminRoute` guards)
- **Data & Forms:** TanStack React Query v5, Axios, React Hook Form, Zod
- **Icons:** Lucide React
- **Testing & Linting:** Vitest, React Testing Library, ESLint

---

## Architecture

```text
incubyte-assessment/
├── client/                     # React + Vite SPA
│   ├── public/
│   ├── src/
│   │   ├── components/         # UI primitives, Navbar/AppLayout/AdminLayout, route guards, ImageUpload
│   │   ├── context/            # AuthContext (JWT session lifecycle)
│   │   ├── features/           # Auth, Events, and Bookings APIs, schemas, hooks, and modals
│   │   ├── hooks/              # useAuth, useImageKitUpload
│   │   ├── lib/                # Axios client (interceptors), TanStack Query client, ImageKit uploader
│   │   ├── pages/              # Login, Register, Events, EventDetails, MyBookings, Admin Dashboard/ManageEvents
│   │   └── routes/             # React Router configuration
│   ├── tests/                  # Frontend Vitest + React Testing Library specs
│   └── vercel.json             # Vercel SPA rewrite & header config
└── server/                     # Express + TypeScript REST API
    ├── migrations/             # Prisma 8 migration snapshots
    └── src/
        ├── config/             # env, database, ImageKit client initialization
        ├── middleware/         # auth (JWT + RBAC), CORS, JSON/cookie parsers, error handlers
        ├── modules/            # auth, events, bookings, imagekit (routes, controllers, services, repositories)
        ├── prisma/             # contract.prisma, contract.json, contract.d.ts, db.ts, seed.ts
        ├── routes/             # Centralized /api router
        ├── tests/              # Unit tests & Supertest / PostgreSQL integration tests
        ├── types/              # Domain & request/response TypeScript types
        └── utils/              # ApiError, asyncHandler, JWT helpers
```

---

## Core Business Rules

- **Authentication & RBAC:** Public self-registration always assigns the `USER` role; admin routes (`POST/PUT/DELETE /api/events`, `POST /api/events/:id/add-seats`) require an authenticated `ADMIN` user.
- **Unique Event Code:** No two active events may share the same `eventCode` (returns `409 Conflict`).
- **Ticket Count Validation:** Bookings require a whole number `>= 1` and `<= availableSeats`; invalid counts leave `availableSeats` unchanged.
- **No Past Event Bookings:** Events whose `startsAt` timestamp has already passed cannot be booked.
- **Atomic Booking & Price Snapshot:** Creating a booking atomically decrements `availableSeats` in PostgreSQL and records `ticketPriceAtBooking`, `totalPrice`, `status` (`CONFIRMED`), and `bookedAt`.
- **Booking Cancellation:** Only the booking owner can cancel a booking, only before `startsAt`, and a booking cannot be cancelled twice. Cancelling atomically marks the booking `CANCELLED`, records `cancelledAt`, and restores seats to `availableSeats`.
- **Direct ImageKit Uploads:** The backend generates single-use `{ token, expire, signature }` credentials via `GET /api/imagekit-auth` without exposing `IMAGEKIT_PRIVATE_KEY` to the frontend bundle.

---

## API Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Health check |
| `POST` | `/api/auth/register` | Public | Register a new user (`USER` role) |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT + user profile |
| `GET` | `/api/events` | Authenticated | List upcoming events (`startsAt > now`) |
| `GET` | `/api/events/search` | Authenticated | Search/filter by `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice` |
| `POST` | `/api/events` | Admin | Create a new event (supports optional `imageUrl`) |
| `PUT` | `/api/events/:id` | Admin | Update an event's details |
| `DELETE` | `/api/events/:id` | Admin | Soft-delete an event |
| `POST` | `/api/events/:id/add-seats` | Admin | Increment `availableSeats` (`{ "seats": 50 }`) |
| `POST` | `/api/events/:id/book` | Authenticated | Book tickets for an event (`{ "tickets": 2 }`) |
| `GET` | `/api/bookings/me` | Authenticated | List bookings made by the logged-in user |
| `POST` | `/api/bookings/:id/cancel` | Authenticated | Cancel an owned upcoming booking and restore seats |
| `GET` | `/api/imagekit-auth` | Authenticated | Generate fresh `{ token, expire, signature }` for direct browser upload to ImageKit |

---

## Local Setup & Running

### Prerequisites
- **Node.js** v20+ and **npm**
- **PostgreSQL** 15+ (local instance with development and test databases, e.g. `kata` and `kata-test`)
- *(Optional, for image uploads)* An **ImageKit** account (`Public Key`, `Private Key`, `URL Endpoint`)

### 1. Backend Setup (`server/`)

```bash
cd server
npm install
```

Create `server/.env` from `server/.env.example`:

```bash
cp .env.example .env
```

Update `server/.env` with your local PostgreSQL connection strings, JWT secret, CORS origin, and ImageKit keys:

```env
PORT=3000
NODE_ENV=development
DATABASE_URL="postgresql://user:password@localhost:5432/kata?schema=public"
DATABASE_URL_TEST="postgresql://user:password@localhost:5432/kata-test?schema=public"
JWT_SECRET="replace-with-a-strong-secret"
JWT_EXPIRES_IN="1d"
CORS_ORIGIN="http://localhost:5173"
IMAGEKIT_PUBLIC_KEY="public_replace_me"
IMAGEKIT_PRIVATE_KEY="private_replace_me"
IMAGEKIT_URL_ENDPOINT="https://ik.imagekit.io/your_imagekit_id"
```

> **Note:** `CORS_ORIGIN` accepts comma-separated origins (e.g. `http://localhost:5173,https://your-app.vercel.app`).

Initialize/sync the PostgreSQL schema using Prisma 8:

```bash
# Emit Prisma contract files if modified
npm run contract:emit

# Initialize or update your development database (DATABASE_URL)
npx prisma db init     # first-time setup
npx prisma db update   # apply schema updates to an existing DB

# Sync your test database (DATABASE_URL_TEST)
NODE_ENV=test npx prisma db update
```

Start the backend development server:

```bash
npm run dev
```

Or build and run compiled output:

```bash
npm run build
npm start
```

The API runs at `http://localhost:3000`.

### 2. Frontend Setup (`client/`)

```bash
cd client
npm install
cp .env.example .env
```

Configure `client/.env`:

```env
VITE_API_URL="http://localhost:3000/api"
VITE_IMAGEKIT_PUBLIC_KEY="public_replace_me"
VITE_IMAGEKIT_URL_ENDPOINT="https://ik.imagekit.io/your_imagekit_id"
```

Start the Vite dev server:

```bash
npm run dev
```

The frontend runs at `http://localhost:5173`.

---

## Admin Seeding

The backend includes an idempotent admin seed script at `server/src/prisma/seed.ts`. Run it from `server/`:

```bash
npx tsx src/prisma/seed.ts
```

- **Default dev credentials** (used when `NODE_ENV` is not `production`):
  - `ADMIN_NAME`: `Admin`
  - `ADMIN_EMAIL`: `admin@example.com`
  - `ADMIN_PASSWORD`: `Admin@123`
- To customize (or seed in `production`, where `ADMIN_PASSWORD` is required), pass `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` as environment variables.

---

## Deployment (Frontend on Vercel)

`client/vercel.json` and `client/.vercelignore` are pre-configured for Vercel:
1. Import the repository in Vercel and set **Root Directory** to `client`.
2. Set Vercel Environment Variables: `VITE_API_URL`, `VITE_IMAGEKIT_PUBLIC_KEY`, and `VITE_IMAGEKIT_URL_ENDPOINT`.
3. Add your deployed Vercel URL (`https://<your-app>.vercel.app`) to `CORS_ORIGIN` on the backend.

---

## Screenshots

> Add your final application screenshots under `docs/screenshots/` and embed them here before final submission:

- **Login & Registration** — Split-screen authentication flow (`docs/screenshots/login.png`)
- **Explore Events Dashboard** — Upcoming events, featured banner, search & filters (`docs/screenshots/events-dashboard.png`)
- **Event Details & Booking Modal** — Seat validation and ticket price breakdown (`docs/screenshots/book-tickets.png`)
- **My Bookings** — Confirmed/cancelled pass history and cancellation confirmation (`docs/screenshots/my-bookings.png`)
- **Admin Dashboard & Manage Events** — Inventory overview, create/edit modal with ImageKit upload, and add seats (`docs/screenshots/admin-manage-events.png`)

---

## Test Report

### Backend (`server/`)

Run all unit, API integration, and PostgreSQL integration tests with coverage:

```bash
cd server
npm run test:coverage
```

**Latest Observed Result:**
- **Test Files:** `14 passed (14)`
- **Tests:** `111 passed (111)`
  - Unit suites (`src/tests/unit/`): `auth.service.test.ts` (11), `auth.middleware.test.ts` (9), `event.service.test.ts` (16), `booking.service.test.ts` (12), `imagekit.service.test.ts` (3)
  - API & Middleware integration suites (`src/tests/integration/`): `auth.integration.test.ts` (10), `event.integration.test.ts` (18), `booking.integration.test.ts` (11), `cors.integration.test.ts` (3), `imagekit.integration.test.ts` (3)
  - PostgreSQL & Seed integration suites (`src/tests/integration/`): `auth.repository.integration.test.ts` (4), `event.repository.integration.test.ts` (5), `booking.repository.integration.test.ts` (4), `seed.integration.test.ts` (2)

**V8 Coverage Summary (`server/src/`):**

| Scope | % Stmts | % Branch | % Funcs | % Lines |
| --- | --- | --- | --- | --- |
| **All files** | **90.43%** | **76.61%** | **91.37%** | **90.55%** |
| `src/modules/auth` | 100% | 87.09% | 100% | 100% |
| `src/modules/bookings` | 95.06% | 78.72% | 100% | 95.00% |
| `src/modules/events` | 94.44% | 78.16% | 100% | 94.08% |
| `src/modules/imagekit` | 100% | 100% | 100% | 100% |
| `src/routes` | 100% | 100% | 100% | 100% |

### Frontend (`client/`)

Run ESLint, Vitest component/flow tests, and production build checks:

```bash
cd client
npm run lint
npm test
npm run build
```

**Latest Observed Result:**
- **ESLint:** `0 errors, 0 warnings`
- **Test Files:** `8 passed (8)`
- **Tests:** `29 passed (29)`
  - `tests/components/Loader.test.jsx` (2)
  - `tests/components/Navbar.test.jsx` (3)
  - `tests/auth/AuthContext.test.jsx` (3)
  - `tests/auth/AuthFlow.test.jsx` (7)
  - `tests/events/EventsDashboard.test.jsx` (3)
  - `tests/bookings/MyBookings.test.jsx` (3)
  - `tests/admin/AdminDashboard.test.jsx` (5)
  - `tests/shared/ImageUpload.test.jsx` (3)
- **Production Build (`vite build`):** Passed cleanly (`2545 modules transformed`).

---

## My AI Usage

### AI Tools Used
- **Gemini (Google Antigravity)** — Primary AI coding assistant across backend and frontend development.

### How I Used AI
- **Architecture & Planning:** Used Gemini to structure the modular Express + TypeScript backend (`config/`, `modules/`, `middleware/`, `routes/`) and the React feature-based frontend (`features/`, `pages/`, `components/`, `context/`, `routes/`).
- **Test-Driven Development (Red-Green-Refactor):** Instructed Gemini to follow a strict Red → Commit → Green workflow—writing failing Vitest unit tests (`auth.service`, `event.service`, `booking.service`), JWT middleware tests, Supertest HTTP integration tests, and PostgreSQL integration tests before implementing service/repository logic.
- **Prisma 8 & Transactional Booking Logic:** Used Gemini to work with Prisma 8 contract definitions (`contract.prisma`), atomic seat decrement/restoration transactions, and idempotent admin seeding.
- **Frontend Implementation & Styling:** Used Gemini to convert HTML/Tailwind design references into reusable React components (`Loader`, `Navbar`, `Modal`, `Table`, `EventCard`, `EventFormModal`, `BookTicketsModal`, `CancelBookingModal`, `ImageUpload`), React Router v8 data routes, Zod schemas, and React Query hooks.
- **ImageKit & Deployment Setup:** Used Gemini to implement backend-signed direct ImageKit uploads (`GET /api/imagekit-auth`, `useImageKitUpload`), integrate `imageUrl` into event forms and cards, and configure `client/vercel.json` + Vite Rolldown chunk splitting.
- **Commit Attribution & History:** Added `Co-authored-by: Gemini <AI@users.noreply.github.com>` trailers on AI-assisted commits and retained raw AI conversation exports for the `prompts/` deliverable.

### Reflection on AI Impact
- **Productivity & Consistency:** AI dramatically accelerated repetitive boilerplate (DTOs, repository adapters, Zod schemas, Tailwind component variants, and comprehensive test matrices) while keeping naming and error handling consistent across modules.
- **Verification Still Required Human Oversight:** I actively guided scope and reviewed AI output carefully—converting TypeScript frontend scaffolding to JavaScript as intended, keeping frontend tests outside `src/`, resolving Prisma 8 schema migration edge cases, auditing `.env` security so `IMAGEKIT_PRIVATE_KEY` never reaches the client bundle, and reverting a temporary Neon database integration back to local PostgreSQL when keeping the environment setup simple. Overall, pairing strict TDD checkpoints with manual review made AI an effective force multiplier without sacrificing code ownership.
