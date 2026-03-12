# QuickBus (DD-Booking-Web)

QuickBus is a MERN-based online bus booking platform with separate passenger and admin experiences.

- Passenger flows: registration/login, route search, seat selection, booking, payment update, booking history, cancellation, profile updates, and contact form.
- Admin flows: admin registration/login, routes, buses, trips, employee management, booking overview, contact requests, and analytics/reports.

The repository is split into two apps:

- `frontend` - React + Vite client
- `backend` - Express + MongoDB API

## Tech Stack

- Frontend: React 18, React Router, Axios, Tailwind CSS, Chart.js
- Backend: Node.js, Express, Mongoose, JWT, bcrypt, cookie-parser, CORS
- Database: MongoDB

## Project Structure

```text
DD-Booking-Web/
|- frontend/
|  |- src/
|  |- public/
|  |- package.json
|- backend/
|  |- src/
|  |- server.js
|  |- package.json
|- readme.md
```

## Prerequisites

- Node.js 18+ (Node.js 20+ recommended)
- npm 9+
- MongoDB connection string (Atlas or local)

## Installation

### 1. Clone and enter project

```bash
git clone <your-repo-url>
cd DD-Booking-Web
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Install frontend dependencies

```bash
cd ../frontend
npm install
```

## Environment Variables

Create `.env` files in both `backend` and `frontend` folders.

### `backend/.env`

```env
PORT=2026
DB_URL=mongodb+srv://<username>:<password>@<cluster-host>
ACCESS_TOKEN=replace_with_a_long_random_secret
ACCESS_TOKEN_EXPIRE=1d
FRONTEND_URL=http://localhost:5173
CHATBOT_URL=
AGENT_URL=
```

Notes:

- The backend app connects using `${DB_URL}/quickbus`, so your `DB_URL` should be the server/cluster base URL (without `/quickbus`).
- `FRONTEND_URL` must match your frontend dev origin.

### `frontend/.env`

```env
VITE_BASE_URI=http://localhost:2026
VITE_LOADER_DELAY=0
```

## Run the Project

Run backend and frontend in separate terminals.

### Terminal 1 - backend

```bash
cd backend
npm run server
```

Backend runs on `http://localhost:2026` (from `PORT`).

### Terminal 2 - frontend

```bash
cd frontend
npm run dev
```

Frontend runs on `http://localhost:5173` by default.

## Available Scripts

### Backend (`backend/package.json`)

- `npm start` - Run API with Node
- `npm run server` - Run API with nodemon

### Frontend (`frontend/package.json`)

- `npm run dev` - Start Vite dev server
- `npm run build` - Production build
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Usage Examples

Base API URL in examples: `http://localhost:2026/api`

### 1. Register passenger

```bash
curl -X POST http://localhost:2026/api/user/register \
  -H "Content-Type: application/json" \
  -d '{
    "name":"Test User",
    "email":"user@example.com",
    "phone":"9876543210",
    "password":"Pass@123"
  }'
```

### 2. Register admin

```bash
curl -X POST http://localhost:2026/api/admin/register \
  -H "Content-Type: application/json" \
  -d '{
    "name":"Admin User",
    "email":"admin@example.com",
    "phone":"9998887776",
    "password":"Pass@123"
  }'
```

### 3. Login (stores auth cookie)

```bash
curl -i -c cookie.txt -X POST http://localhost:2026/api/login \
  -H "Content-Type: application/json" \
  -d '{
    "email":"user@example.com",
    "password":"Pass@123"
  }'
```

### 4. Search buses

```bash
curl -X POST http://localhost:2026/api/user/search \
  -H "Content-Type: application/json" \
  -d '{
    "from":"Ahmedabad",
    "to":"Surat",
    "traveldate":"2026-03-10"
  }'
```

### 5. Get booked seats for a trip (authenticated user)

```bash
curl -b cookie.txt -X POST http://localhost:2026/api/ticket/seat/get \
  -H "Content-Type: application/json" \
  -d '{
    "tripId":"<trip_id>",
    "from":"Ahmedabad",
    "to":"Surat",
    "traveldate":"2026-03-10"
  }'
```

### 6. Create ticket (authenticated user)

```bash
curl -b cookie.txt -X POST http://localhost:2026/api/ticket/ \
  -H "Content-Type: application/json" \
  -d '{
    "from":"Ahmedabad",
    "to":"Surat",
    "tripId":"<trip_id>",
    "price":900,
    "ticketdate":"2026-03-10",
    "seats":[1,2],
    "passengers":[
      {"name":"A User","age":26,"gender":"male"},
      {"name":"B User","age":24,"gender":"female"}
    ]
  }'
```

### 7. Mark payment complete (authenticated user)

```bash
curl -b cookie.txt -X PUT http://localhost:2026/api/ticket/update/payment/<ticket_id> \
  -H "Content-Type: application/json" \
  -d '{"price":900}'
```

### 8. Fetch passenger bookings (authenticated user)

```bash
curl -b cookie.txt http://localhost:2026/api/ticket/user/get
```

### 9. Admin routes examples (authenticated admin)

Create route:

```bash
curl -b cookie.txt -X POST http://localhost:2026/api/admin/route/ \
  -H "Content-Type: application/json" \
  -d '{
    "stops":[
      {"name":"Ahmedabad","predistance":0,"pretime":0},
      {"name":"Vadodara","predistance":110,"pretime":2},
      {"name":"Surat","predistance":150,"pretime":3}
    ]
  }'
```

Create bus:

```bash
curl -b cookie.txt -X POST http://localhost:2026/api/admin/bus/ \
  -H "Content-Type: application/json" \
  -d '{
    "name":"QuickBus Express",
    "busnumber":"GJ01AB1234",
    "totalseats":40,
    "type":"seating",
    "baseprice":1.2,
    "amenties":["WiFi","Charging"]
  }'
```

## Frontend Usage

- Open `http://localhost:5173`
- Passenger routes:
  - `/` home search
  - `/buses` bus results
  - `/seat-selection` seat booking
  - `/my-bookings` booking history
  - `/profile` and `/update-profile`
- Admin routes:
  - `/admin` dashboard
  - `/admin/manage-routes`
  - `/admin/manage-buses`
  - `/admin/manage-trips`
  - `/admin/bookings`
  - `/admin/reports`

## API Route Summary

### Public/Auth

- `POST /api/login`
- `PUT /api/forgetPassword`
- `POST /api/user/register`
- `POST /api/admin/register`
- `POST /api/user/search`
- `POST /api/user/contact-us`
- `GET /api/admin/route/stops`

### User-protected

- `POST /api/logout`
- `PUT /api/user/`
- `POST /api/ticket/seat/get`
- `POST /api/ticket/`
- `GET /api/ticket/user/get`
- `GET /api/ticket/user/:id`
- `PUT /api/ticket/:id`
- `PUT /api/ticket/update/payment/:id`

### Admin-protected

- `GET /api/admin/dashboard/home`
- `POST /api/admin/dashboard/report`
- `POST /api/admin/route/`
- `GET /api/admin/route/get`
- `PUT /api/admin/route/update`
- `DELETE /api/admin/route/:id`
- `POST /api/admin/bus/`
- `GET /api/admin/bus/get`
- `PUT /api/admin/bus/`
- `DELETE /api/admin/bus/:id`
- `POST /api/trip/`
- `GET /api/trip/get`
- `PUT /api/trip/update`
- `DELETE /api/trip/delete/:id`
- `POST /api/emp/create`
- `GET /api/emp/getemps`
- `PUT /api/emp/update`
- `DELETE /api/emp/delete/:id`

## Data Models (High Level)

- User: profile, credentials, role (`user` or `admin`)
- Route: ordered stops with distance/time between stops
- Bus: identity, seat capacity, type, pricing, amenities
- Trip: links bus + route + operational schedule/days
- Ticket: journey segment, seats, passengers, payment/status, PNR
- ContactUs: customer support requests

## Common Issues

- CORS errors: ensure `FRONTEND_URL` exactly matches the frontend origin.
- MongoDB connection errors: verify `DB_URL` and network access/IP allowlist.
- Auth failures after login: include credentials/cookies in frontend requests (`withCredentials: true`).
- Empty bus search: confirm routes/trips exist and travel date/day matches trip schedule.

## Suggested Next Improvements

- Add Docker/Compose for one-command local setup
- Add seed scripts for sample route/bus/trip data
- Add integration tests for booking and cancellation edge cases
- Add rate limiting and request validation middleware
