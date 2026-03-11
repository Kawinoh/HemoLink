# HemoLink

HemoLink is a full-stack web-based blood donation and blood bank management system with:

- Next.js + TypeScript frontend
- NestJS + TypeScript backend
- MySQL + Prisma ORM
- Socket.IO real-time alerts and stock updates
- JWT auth and role-based access (`ADMIN`, `DONOR`, `HOSPITAL`)

## Project Structure

```txt
HemoLink/
  backend/   # NestJS API + Prisma schema
  frontend/  # Next.js app router UI
```

## Features Implemented

- Authentication and authorization (`/auth/register`, `/auth/login`, `/auth/profile`)
- Donor profile + donation history + eligibility interval logic
- Hospital request creation/tracking workflow
- Blood unit stock intake, availability search, expiry tracking
- Request lifecycle: approve / reject / fulfill
- Emergency alerts with Socket.IO broadcasts
- Admin modules: users, locations, stock, expiry, requests, alerts, reports
- Audit logs for sensitive actions
- Modern animated UI with responsive role-based dashboards

## Quick Start

### 1. Start MySQL (Docker)

```bash
docker compose up -d
```

### 2. Configure Environment

Copy env examples:

- `backend/.env.example` -> `backend/.env`
- `frontend/.env.example` -> `frontend/.env.local`

### 3. Install Dependencies

```bash
npm --prefix backend install
npm --prefix frontend install
```

### 4. Prisma Setup

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

### 5. Run Apps

Backend:

```bash
npm run dev:backend
```

Frontend:

```bash
npm run dev:frontend
```

## Default Seed Accounts

- Admin: `admin@hemolink.org` / `Password123!`
- Donor: `donor@hemolink.org` / `Password123!`
- Hospital: `hospital@hemolink.org` / `Password123!`

## Core API Modules

- `auth`
- `users`
- `donors`
- `hospitals`
- `locations`
- `blood-units`
- `requests`
- `alerts`
- `reports`
- `audit-logs`

## Real-Time Events

- `alert.created`
- `blood_stock.updated`
- `request.status_changed`
- `blood_unit.expiring`

