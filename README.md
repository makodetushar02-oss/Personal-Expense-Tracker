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
   DATABASE_URL=postgresql://postgres:your_password@localhost:5432/expense_tracker
   PGSSL=false
   JWT_SECRET=your_long_random_secret
   ```
3. Start the API server:
   ```bash
   npm run dev
   ```

### 2. Frontend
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

- **Backend unit tests:** `cd backend && npm test`
- **Frontend unit tests:** `cd frontend && npm test`
- **Frontend lint & build:** `cd frontend && npm run lint && npm run build`

## API Endpoints

- `GET /api/health` — API health check
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Login and receive JWT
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
2. **Backend (Render):** Create a new Web Service pointing to `backend/`, set Build Command `npm install`, Start Command `npm start`, and add `DATABASE_URL`, `PGSSL=true`, `JWT_SECRET`, and `CLIENT_ORIGIN` (your Vercel URL) in Render Environment Variables.
3. **Frontend (Vercel):** Import the repo, set Root Directory to `frontend`, Framework Preset to `Vite`, and add `VITE_API_URL` pointing to your Render service URL (`https://<your-api>.onrender.com/api`).
