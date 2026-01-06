# 🚌 QuickBus

QuickBus is an **Online Bus Booking System** built using the **MERN stack**.  
It allows passengers to search buses, select seats, book tickets, and manage bookings, while admins can manage buses, routes, and pricing.

---

## 📌 1. System Overview

The Online Bus Booking System allows users to:

- Search buses by source, destination, and date
- View available seats and fares
- Book seats and make payments
- Receive booking confirmation
- Allow admins to manage buses, routes, and schedules

### 🛠 Tech Stack (MERN)

- **MongoDB** – Database  
- **Express.js** – Backend framework  
- **React.js** – Frontend  
- **Node.js** – Runtime environment  

---

## 👥 2. User Roles

### User (Passenger)
- Register / Login
- Search buses
- Select seats
- Book tickets
- View booking history
- Cancel tickets

### Admin
- Register / Login
- Add / update / delete buses
- Manage routes
- Set ticket prices
- View all bookings

---

## 🎨 3. Frontend Pages (React)

### User Side
- Home Page (Search buses)
- Bus List Page
- Seat Selection Page  
  *(Can select multiple seats with passenger details)*
- Booking Confirmation Page
- Booking Cancellation Page
- My Bookings Page
- Login / Register / Forgot Password

### Admin Side
- Admin Dashboard
- Add Bus
- View Bookings
- Manage Buses

---

## 💺 4. Seat Selection Logic

- Seats are represented as numbers (1–50)
- Already booked seats are disabled in the UI
- Seat availability is checked before final booking
- Atomic operations in MongoDB are used to prevent double booking

---

## 🔐 5. Security Best Practices

- Password hashing using **bcrypt**
- **JWT-based authentication**
- Role-based access control (User / Admin)
- Input validation on all APIs

---

## 🧩 6. Database Models

### 1️⃣ User
```txt
- _id
- name
- email (unique)
- phone
- password (hashed)
- role (user | admin)
- createdAt
```

### 2️⃣ Route
```
- _id
- from
- to
- distance
- estimatedDuration
```

### 3️⃣ Ticket
```
- _id
- userId
- busId
- pnr
- seats [1, 2, 3]
- passengers [
    { name, age, gender }
  ]
- totalAmount
- status (booked / cancelled)
- paymentStatus
- createdAt
```

### 4️⃣ Bus
```
- _id
- busNumber
- totalSeats
- type (AC / Non-AC / Sleeper)
- routeId
- departureTime
- arrivalTime
- basePrice (AC / Non-AC / Sleeper) per KM
```

## 🔗 7. Backend Routes
### 🔐 Authentication
```
POST   /api/auth/register             → User/Admin registration
POST   /api/auth/login                → Login (JWT)
POST   /api/auth/forgot-password      → Send reset link / OTP
POST   /api/auth/reset-password       → Reset password
```

### 👤 User Profile
```
GET    /api/users/me                  → Get logged-in user details
```

### 🔍 Search & View Buses
```
GET    /api/buses/search              → Search buses
Query Params: from, to, date

GET    /api/buses/:busId              → Get bus details
```

### 💺 Seat Availability
```
GET    /api/buses/:busId/seats        → Returns booked seats for the bus
```

### 🎫 Ticket Booking
```
POST   /api/tickets/book
Body:
- busId
- seats[]
- passengers[]
- paymentMethod
```

### 📑 Booking Management
```
GET    /api/tickets/my                → User booking history
GET    /api/tickets/:ticketId         → Booking details
PUT    /api/tickets/:ticketId/cancel  → Cancel ticket
```

### 🚌 Bus Routes (Admin)
```
POST   /api/buses                     → Add new bus
PUT    /api/buses/:busId              → Update bus details
DELETE /api/buses/:busId              → Delete bus
```

### 🗺 Route Management (Admin)
```
POST   /api/routes                    → Add travel route
GET    /api/routes                    → Get all routes
GET    /api/routes/:routeId           → Route details
PUT    /api/routes/:routeId           → Update route
DELETE /api/routes/:routeId           → Delete route
```