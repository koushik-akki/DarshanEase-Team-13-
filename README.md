# DarshanEase — Hassle-Free Temple Darshan Booking System

DarshanEase is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application for exploring famous Indian temples, checking real-time darshan slot availability, reserving multi-devotee tickets online, completing simulated checkout payments, and generating verifiable digital QR-code & PDF darshan passes.

---

## Features by Role

### Devotee (`user`)
- Secure JWT registration and login (`role` locked to `user` on registration).
- Explore and search temples by name, deity, city, or state.
- View temple details, timings, dress code, highlights, and real-time slot availability per date.
- Reserve darshan slots for 1 to 10 devotees with atomic overbooking prevention.
- Simulated Razorpay-style payment flow (UPI, Debit Card, Credit Card, NetBanking, plus payment-failure & retry support).
- Instant Digital QR-Code Ticket view with one-click downloadable PDF pass (`qrcode` + `jspdf`).
- Booking history, status filtering, and eligible booking cancellation (automatically releases slot seats and initiates refund request).
- Payment & refund history, profile updates, and in-app notification center.

### Administrator (`admin`)
- Analytics dashboard with revenue metrics, booking counts, pending refunds, and temple-wise revenue breakdown.
- Full Temple CRUD with local image upload via Multer (`/uploads`) and ticket category pricing.
- Darshan Slot management (single slot CRUD + bulk multi-day schedule generator).
- Global booking oversight, cancellation, and gate QR pass verification (`Verify QR Pass` + check-in).
- Payment monitoring and one-click refund approval for cancelled bookings.
- Registered devotee directory with active/disabled status control.

---

## Tech Stack
- **Database:** MongoDB with Mongoose ODM
- **Backend:** Node.js, Express.js (ES Modules), JWT (`jsonwebtoken`), `bcryptjs`, `multer`, `cors`, `dotenv`
- **Frontend:** React 18, Vite, Tailwind CSS (Deep Emerald Green, Royal Gold & Warm Ivory luxury glassmorphism theme), React Router v6, Axios, Lucide React, `qrcode`, `jspdf`

---

## Folder Structure (MVC Pattern)

```text
DarshanEase/
├── .gitignore
├── README.md
├── server/
│   ├── config/db.js              # MongoDB connection
│   ├── models/                   # Mongoose schemas (Data layer)
│   │   ├── User.js
│   │   ├── Temple.js
│   │   ├── DarshanSlot.js
│   │   ├── Booking.js
│   │   ├── Payment.js
│   │   └── Notification.js
│   ├── controllers/              # Business logic (Controller layer)
│   │   ├── authController.js
│   │   ├── templeController.js
│   │   ├── slotController.js
│   │   ├── bookingController.js
│   │   ├── paymentController.js
│   │   ├── adminController.js
│   │   └── notificationController.js
│   ├── routes/                   # Express URL-to-controller mappings
│   ├── middleware/               # JWT protect, role authorize, errorHandler, multer upload
│   ├── utils/generateToken.js
│   ├── uploads/                  # Static temple images served at /uploads
│   ├── app.js                    # Express app setup
│   ├── server.js                 # Server bootstrap
│   └── seed.js                   # Database seeder (5 temples, slots, sample bookings)
└── client/
    ├── src/
    │   ├── components/           # Reusable UI tokens (Button, Card, Table, Modal, etc.)
    │   ├── context/AuthContext.jsx
    │   ├── layouts/DashboardLayout.jsx
    │   ├── services/             # Axios API client modules
    │   ├── pages/                # React Views (Devotee + Admin pages)
    │   └── App.jsx               # Role-guarded routes
    └── vite.config.js
```

---

## Setup & Running Locally

1. **Ensure MongoDB is running** on `mongodb://127.0.0.1:27017` (MongoDB Community Server).
2. **Configure Environment Variables**:
   - Copy `server/.env.example` to `server/.env` and verify `MONGO_URI` and `JWT_SECRET`.
   - Copy `client/.env.example` to `client/.env` (optional; defaults to `http://localhost:5000/api`).
3. **Install Dependencies**:
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```
4. **Seed the Database** (creates admin, sample devotees, 5 famous temples, 7 days of slots, bookings, payments, and notifications):
   ```bash
   cd server
   npm run seed
   ```
5. **Run Development Servers** (in two terminals):
   ```bash
   # Terminal 1 - Backend (http://localhost:5000)
   cd server && npm run dev

   # Terminal 2 - Frontend (http://localhost:5173)
   cd client && npm run dev
   ```

---

## Seeded Login Accounts

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@darshanease.com` | `Admin@123` |
| **Devotee** | `devotee@darshanease.com` | `User@123` |
| **Devotee** | `priya@darshanease.com` | `User@123` |

---

## REST API Reference

| Method | Endpoint | Access | Controller |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | `registerUser` |
| `POST` | `/api/auth/login` | Public | `loginUser` |
| `GET` | `/api/auth/me` | Logged-in | `getUserProfile` |
| `PUT` | `/api/auth/profile` | Logged-in | `updateUserProfile` |
| `GET` | `/api/temples` | Public | `getTemples` |
| `GET` | `/api/temples/:id` | Public | `getTempleById` |
| `POST` | `/api/temples` | Admin | `createTemple` |
| `PUT` | `/api/temples/:id` | Admin | `updateTemple` |
| `DELETE` | `/api/temples/:id` | Admin | `deleteTemple` |
| `GET` | `/api/slots` | Public | `getSlots` |
| `GET` | `/api/slots/:id` | Public | `getSlotById` |
| `POST` | `/api/slots` | Admin | `createSlot` |
| `POST` | `/api/slots/bulk` | Admin | `bulkCreateSlots` |
| `PUT` | `/api/slots/:id` | Admin | `updateSlot` |
| `DELETE` | `/api/slots/:id` | Admin | `deleteSlot` |
| `POST` | `/api/bookings` | Logged-in | `createBooking` |
| `GET` | `/api/bookings/my` | Logged-in | `getMyBookings` |
| `GET` | `/api/bookings` | Admin | `getAllBookings` |
| `GET` | `/api/bookings/:id` | Owner / Admin | `getBookingById` |
| `PUT` | `/api/bookings/:id/cancel` | Owner / Admin | `cancelBooking` |
| `POST` | `/api/bookings/verify-qr` | Admin | `verifyQrTicket` |
| `POST` | `/api/payments/checkout` | Owner / Admin | `processMockPayment` |
| `GET` | `/api/payments/my` | Logged-in | `getMyPayments` |
| `GET` | `/api/payments` | Admin | `getAllPayments` |
| `PUT` | `/api/payments/:id/refund` | Admin | `processRefund` |
| `GET` | `/api/admin/stats` | Admin | `getDashboardStats` |
| `GET` | `/api/admin/users` | Admin | `getUsers` |
| `PUT` | `/api/admin/users/:id/status` | Admin | `toggleUserStatus` |
| `GET` | `/api/notifications` | Logged-in | `getMyNotifications` |
| `PUT` | `/api/notifications/:id/read` | Owner | `markNotificationRead` |
| `PUT` | `/api/notifications/read-all` | Logged-in | `markAllNotificationsRead` |

---

## Screenshots

- _Landing & Temple Showcase (Emerald & Gold Luxury Theme)_ — `[Placeholder: screenshots/landing.png]`
- _Temple Detail & Real-Time Slot Booking_ — `[Placeholder: screenshots/booking.png]`
- _Digital QR-Code & PDF Darshan Pass_ — `[Placeholder: screenshots/qr-ticket.png]`
- _Admin Dashboard, Revenue Breakdown & QR Verification_ — `[Placeholder: screenshots/admin-dashboard.png]`
