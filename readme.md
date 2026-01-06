# 🚌 QuickBus

QuickBus is an **Online Bus Booking System** built using the **MERN stack**.  
It allows passengers to search buses, select seats, book tickets, and manage bookings, while admins can manage buses, routes, and pricing.

---

## Scope of the System 
  - The system provides an end-to-end online bus ticket booking platform for passengers and administrators.
  - Enables users to search buses based on source, destination, and travel date.
  - Displays real-time seat availability, bus type, timing, and fare details.
  - Supports multi-seat selection with passenger details for each seat.
  - Allows users to book, view, and cancel tickets through a secure interface.
  - Generates unique PNR numbers for each booking to support tracking and verification.
  - Implements role-based access control for users and administrators.
  - Enables administrators to manage buses, routes, schedules, and pricing.
  - Ensures data consistency and prevention of double booking.
  - Provides secure authentication, authorization, and session management.
  - Can be extended to support payment gateways, notifications, and analytics in future enhancements.

  ---

## Objectives of the System

  - To develop a user-friendly and reliable online bus booking system using the MERN stack.
  - To automate the bus search, seat selection, and ticket booking process.
  - To provide real-time seat availability and prevent duplicate bookings.
  - To ensure secure user authentication using JWT and encrypted passwords.
  - To support multi-passenger bookings in a single transaction.
  - To enable ticket cancellation with proper status and payment handling.
  - To simplify administrative operations such as bus, route, and fare management.
  - To maintain data integrity and consistency across bookings and seat allocations.
  - To improve accessibility and convenience compared to traditional offline booking systems.
  - To build a modular and scalable architecture that supports future feature expansion.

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