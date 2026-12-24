# Personal Expense Tracker

Full-stack personal finance management application for tracking daily income, expenses, savings, analytics, and monthly budgets in **INR (₹)**.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS v4, React Router, Recharts, Lucide Icons
- **Backend:** Node.js, Express.js, JWT Authentication, bcryptjs, `pg` (node-postgres)
- **Database:** PostgreSQL (`psql`)

## Project Structure

```text
personal-expense-tracker/
├── backend/        # Express REST API, PostgreSQL schema/models, auth & validation
└── frontend/       # React + Vite + Tailwind CSS dashboard
```

## Local Setup

### 1. Database (PostgreSQL)
1. Ensure PostgreSQL is running locally (e.g., `postgresql-x64-19` service on Windows).
2. Create the database in `psql`:
   ```sql
   CREATE DATABASE expense_tracker;
   ```
3. *(Optional)* The backend automatically creates tables on startup from `backend/db/schema.sql`, or you can apply it manually:
   ```bash
   psql -U postgres -d expense_tracker -f backend/db/schema.sql
   ```

### 2. Backend
1. Navigate to `backend/` and install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Create `backend/.env` from `backend/.env.example`:
   ```env
   PORT=5000
   CLIENT_ORIGIN=http://localhost:5173
   TRUST_PROXY_HOPS=0
   DATABASE_URL=postgresql://postgres:your_password@localhost:5432/expense_tracker
   PGSSL=false
   APP_TIMEZONE=Asia/Kolkata
   JWT_SECRET=your_long_random_secret
   JWT_ACCESS_TTL=10m
   BCRYPT_ROUNDS=12
   OTP_SECRET=another_long_random_secret
   # SMTP_HOST=smtp.example.com
   # SMTP_PORT=587
   # SMTP_SECURE=false
   # SMTP_USER=your_smtp_username
   # SMTP_PASSWORD=your_smtp_password
   # AUTH_EMAIL_FROM=Personal Expense Tracker <no-reply@example.com>
   ```
   Without SMTP settings, local development signs you in without a code and password reset is unavailable. To enable both, uncomment and fill in the SMTP lines. Use separate, randomly generated `JWT_SECRET` and `OTP_SECRET` values of at least 32 characters. Authentication codes are emailed, expire after 10 minutes, and are limited to five verification attempts. Access tokens stay in memory; rotating refresh tokens use HttpOnly cookies.
3. Start the API server:
   ```bash
   npm run dev
   ```

### 3. Frontend
1. Navigate to `frontend/` and install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Create `frontend/.env` from `frontend/.env.example` (optional for local dev):
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
3. Start the Vite dev server:
   ```bash
   npm run dev
   ```

## Running Tests & Checks

- **Backend tests:** `cd backend && npm test` (needs `DATABASE_URL` pointing to a test database)
- **Frontend unit tests:** `cd frontend && npm test`
- **Frontend lint & build:** `cd frontend && npm run lint && npm run build`

## API Endpoints

- `GET /api/health` — API health check
- `POST /api/auth/register` — Start registration and email verification
- `POST /api/auth/login` — Verify the password and email a sign-in code
- `POST /api/auth/verify-otp` — Verify a six-digit code and start a session
- `GET /api/auth/csrf-token` — Get a CSRF token for session-cookie requests
- `POST /api/auth/refresh` — Rotate the refresh token and issue a new access token
- `POST /api/auth/logout` — Revoke the current session
- `POST /api/auth/logout-all` — Revoke all sessions for the authenticated account
- `POST /api/auth/change-password` — Change the authenticated account password
- `POST /api/auth/forgot-password` — Email a short-lived reset token when the account exists
- `POST /api/auth/reset-password` — Set a new password with a reset token
- `GET /api/auth/me` — Get current authenticated user
- `GET /api/transactions` — List user's transactions
- `GET /api/transactions/summary` — Financial totals, monthly summaries & category share
- `POST /api/transactions` — Create a transaction
- `PUT /api/transactions/:id` — Update a transaction
- `DELETE /api/transactions/:id` — Delete a transaction
- `GET /api/budgets?month=YYYY-MM` — List user's budgets for a month
- `PUT /api/budgets` — Create or update a monthly/category budget
- `DELETE /api/budgets/:id` — Delete a budget

## Deployment Guide

1. **Database (PostgreSQL):** Provision a managed PostgreSQL instance (e.g., Neon, Supabase, or Render PostgreSQL) and copy the `DATABASE_URL`.
2. **Backend (Render):** Create a new Web Service pointing to `backend/`, set Build Command `npm install`, Start Command `npm start`, and add `NODE_ENV=production`, `DATABASE_URL`, `PGSSL=true`, `JWT_SECRET`, and `CLIENT_ORIGIN` (your Vercel URL) in Render Environment Variables.
   Also set `OTP_SECRET` and your SMTP settings. Set `TRUST_PROXY_HOPS=1` when deployed behind Render's single trusted proxy; leave it at `0` for direct/local connections. The Vercel origin must be allowed by `CLIENT_ORIGIN` for credentialed requests and CSRF validation.
3. **Frontend (Vercel):** Import the repo, set Root Directory to `frontend`, Framework Preset to `Vite`, and add `VITE_API_URL` pointing to your Render service URL (`https://<your-api>.onrender.com/api`).
