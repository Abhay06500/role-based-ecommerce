# ShopHub — Role-Based E-Commerce Platform

Full-stack e-commerce application built for the **Full Stack Developer Internship** one-day technical assessment.

## Features

- **Three roles**: Admin, Sales Person, User with **backend-enforced** permissions
- Secure registration/login (bcrypt + JWT)
- Product CRUD with ownership checks and Cloudinary image uploads
- Search, category & price filters
- Persistent cart & wishlist
- Razorpay test-mode checkout with server-side signature verification, plus a no-credentials demo simulation
- Role-specific order views and admin sales stats
- Responsive React frontend with Tailwind CSS

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite, Tailwind CSS, React Router, Axios, Lucide icons |
| Backend | Node.js, Express, MongoDB, Mongoose |
| Auth | bcryptjs, JWT (HttpOnly cookie + Bearer) |
| Images | Cloudinary |
| Payments | Razorpay test mode or clearly labeled local demo simulation |
| Validation | Zod |

## Project Structure

```
/
├── frontend/          # React + Vite app
├── backend/           # Express API
├── screenshots/       # Application screenshots
├── .env.example
├── .gitignore
├── README.md
├── IMPLEMENTATION_REPORT.md
└── STATUS.md
```

## Prerequisites

- Node.js ≥ 18
- MongoDB (local or Atlas)
- Cloudinary account (free tier)
- Razorpay test-mode keys for real gateway checkout (optional; without them checkout runs as a clearly labeled demo)

## Setup & Installation

### 1. Clone & install

```bash
cd role-based-ecommerce

# Backend
cd backend
cp ../.env.example .env   # or create backend/.env
# Edit .env with your values
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Environment variables (backend/.env)

See `.env.example` for the full list. Minimum required:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your_long_random_secret_here
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
# Optional: set both only to use Razorpay's real test checkout
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
```

### 3. Seed test data

```bash
cd backend
npm run seed
```

Creates:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@example.com | Admin@123 |
| Sales Person | sales@example.com | Sales@123 |
| User | user@example.com | User@123 |

### 4. Run locally

```bash
# Terminal 1 — Backend
cd backend
npm run dev   # or npm start

# Terminal 2 — Frontend
cd frontend
npm run dev
```

- Frontend: http://localhost:5173
- Backend:  http://localhost:5000/api/health

## API Overview

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | /api/auth/register | Public | Register (always role=user) |
| POST | /api/auth/login | Public | Login |
| GET | /api/auth/me | Auth | Current user |
| GET | /api/products | Public | List/search/filter |
| POST | /api/products | Sales/Admin | Create (multipart image) |
| PUT/DELETE | /api/products/:id | Owner/Admin | Update/Delete |
| GET/POST | /api/cart/* | Auth | Cart operations |
| GET/POST | /api/wishlist/* | Auth | Wishlist |
| POST | /api/payments/create-order | Auth | Create Razorpay order |
| POST | /api/payments/verify | Auth | Verify signature & confirm real payment |
| POST | /api/payments/demo-complete | Auth | Complete no-credentials demo payment (no money charged) |
| GET | /api/orders/my | Auth | Own orders |
| GET | /api/orders/seller | Sales/Admin | Orders with my products |
| GET | /api/orders/admin/* | Admin | All orders & stats |

## Role Permission Matrix

| Action | User | Sales | Admin |
|--------|------|-------|-------|
| Browse/search products | ✓ | ✓ | ✓ |
| Cart & wishlist | ✓ | ✓ | ✓ |
| Place order | ✓ | ✓ | ✓ |
| View own orders | ✓ | ✓ | ✓ |
| Create/edit/delete own products | | ✓ | ✓ |
| View orders of own products | | ✓ | ✓ |
| Manage any product | | | ✓ |
| Manage users & roles | | | ✓ |
| View all orders + stats | | | ✓ |

**Important**: All restrictions are enforced on the backend. Hiding UI buttons alone is insufficient.

## Deployment

### Backend → Render

1. Push repo to GitHub
2. New Web Service on Render → connect repo
3. Root Directory: `backend`
4. Build: `npm install`
5. Start: `npm start`
6. Add all environment variables from `.env.example`
7. Set `NODE_ENV=production`, `CLIENT_URL=https://your-frontend.vercel.app`, `COOKIE_SECURE=true`

### Frontend → Vercel

1. Import repo on Vercel
2. Root Directory: `frontend`
3. Build: `npm run build`
4. Output: `dist`
5. Environment: `VITE_API_URL=https://your-backend.onrender.com/api`

## Git Workflow

```bash
git init
git add .
git commit -m "feat: initial project structure and backend models"

# After each milestone
git add -A
git commit -m "feat: authentication and RBAC middleware"
# ... more commits

# Feature branch example
git checkout -b feature/razorpay-checkout
# ... work
git push -u origin feature/razorpay-checkout
# Open PR on GitHub and merge
```

## Feature Completion Summary

| Feature | Implementation Summary |
|---------|------------------------|
| Authentication | JWT + bcrypt, HttpOnly cookie, register always creates role=user |
| Role-Based Access | Middleware `protect` + `authorize`; ownership checks on product routes |
| Product CRUD | Full CRUD, Cloudinary upload, text search, category/price filters |
| Wishlist | Persistent MongoDB wishlist per user |
| Cart | Quantity update, stock validation, cart count |
| Razorpay | Server creates order from DB prices; real payments use HMAC verification; no-key demo payments are labeled simulated and do not count as sales |
| Orders | Scoped by role; admin stats (sales, counts) |
| Deployment | Ready for Render + Vercel (see above) |

## Known Limitations

- Cloudinary requires real credentials for uploads. Razorpay keys are optional for checkout; without them, checkout simulates a payment and clearly indicates that no money is charged.
- Automated test suite is minimal; prefer manual API + UI verification.
- CORS is intentionally permissive for assessment; tighten for production.
- Screenshots and live URLs must be added after local run / deployment.

## License

ISC — Assessment submission.
