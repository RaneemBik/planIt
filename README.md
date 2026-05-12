# PlanIt

PlanIt is a full-stack event planning platform with AI-assisted planning, guest management, budgets, checklists, seating, timelines, RSVP flows, and premium upgrades.

This repository contains:
- Frontend: React + TypeScript + Vite
- Backend: Node.js + Express + MongoDB

## Features

- Event planning dashboard with live stats
- Guest list management with groups and RSVP tracking
- AI insights: budget analysis, risk detection, and suggestions
- Budget and expense tracking
- Checklist generator and task tracking
- Seating planner and timeline builder
- Public RSVP page with QR check-in
- Premium plans with unlimited AI usage

## Tech Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, Framer Motion
- Backend: Node.js, Express, MongoDB (Mongoose)
- Auth: JWT
- AI: Google Generative AI (Gemini)

## Repository Structure

```
/
	src/                    # Frontend app
	planit-backend/         # Backend API
	cypress/                # End-to-end tests
```

## Quick Start (No Local Database Required)

You can run the backend using an in-memory MongoDB instance with seeded data.

### 1) Backend (in-memory + seed)

```bash
cd planit-backend
npm install

# Create .env (or set variables in your shell)
cp .env.example .env

# Enable in-memory database + seed
# .env values:
# USE_IN_MEMORY_DB=true
# SEED_DB=true

npm run dev
```

Seed data is loaded automatically from:
- [planit-backend/src/seed/seed.js](planit-backend/src/seed/seed.js)

Demo account:
- Email: `demo@planit.test`
- Password: `password123`

### 2) Frontend

```bash
npm install --legacy-peer-deps
cp .env.example .env

# Ensure API URL points to the backend
# VITE_API_URL=http://localhost:5000/api

npm run dev
```

Open: http://localhost:5173

## Quick Start (With Local MongoDB)

If you prefer a local database:

```bash
cd planit-backend
npm install
cp .env.example .env

# Set MONGO_URI in .env to your local instance
# MONGO_URI=mongodb://localhost:27017/planit

npm run dev
```

## Environment Variables

### Frontend (.env)

```env
VITE_API_URL=http://localhost:5000/api
```

### Backend (planit-backend/.env)

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/planit
JWT_SECRET=replace_with_secure_value
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:5173

# Optional: run without a local database
USE_IN_MEMORY_DB=true
SEED_DB=true
```

## Scripts

### Frontend

```bash
npm run dev
npm run build
npm run preview
```

### Backend

```bash
npm run dev
npm start
npm test
```

## Seed Data

The seed script creates a demo user, a sample event, guests, checklist items, timeline entries, expenses, and a welcome notification.

Seed file: [planit-backend/src/seed/seed.js](planit-backend/src/seed/seed.js)

To reload seed data at any time:

```bash
# Ensure SEED_DB=true or USE_IN_MEMORY_DB=true
npm run dev
```

## Routes (Frontend)

- `/` — Landing page
- `/login` — Sign in
- `/register` — Create account
- `/rsvp/:guestId` — Public RSVP page
- `/dashboard` — Overview
- `/events` — Event list
- `/events/create` — Create event
- `/events/:id` — Event detail tabs (Overview, Guests, Budget, Checklist, AI)
- `/calendar` — Calendar view
- `/ai` — Global AI assistant
- `/profile` — Profile
- `/settings` — Settings
- `/upgrade` — Pricing / upgrade

## API (Backend)

Backend base URL: `http://localhost:5000/api`

The API includes routes for auth, events, guests, RSVP, checklist, expenses, groups, seating, timeline, notifications, AI, uploads, and billing.

## Notes

- AI usage is controlled by per-user credits (free) or unlimited for premium accounts.
- Credits are stored per user and do not reset.
- In-memory mode is recommended for demos or quick evaluation without installing MongoDB.
