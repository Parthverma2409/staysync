# StaySync

A full-stack, multi-platform hotel management system built as a Turborepo monorepo. StaySync covers the entire hotel operations lifecycle — from guest check-in to housekeeping to SOS emergencies — across a React Native mobile app and a Next.js admin dashboard, all powered by Supabase.

## Apps & Packages

| Package | Description |
|---|---|
| `apps/mobile` | Expo (React Native) app — dual-mode for **Guests** and **Staff** |
| `apps/web` | Next.js 14 admin dashboard for managers and front desk |
| `packages/shared` | Shared TypeScript types, constants, and utilities |
| `supabase/` | Database migrations, RLS policies, and Edge Functions |

## Features

### Guest App
- Digital check-in / check-out with QR-based room key
- Room service & F&B ordering with live order tracking
- Amenity booking (spa, gym, pool)
- AI concierge chat (powered by Supabase Edge Functions)
- SOS emergency trigger with GPS location sharing
- Invoice view and Stripe-powered payment

### Staff App
- Real-time task dashboard (housekeeping, maintenance)
- Service request queue with priority management
- SOS alert acknowledgement and resolution
- Duty toggle and shift management

### Admin Web Dashboard
- Room grid with live status (vacant/occupied/maintenance)
- Housekeeping kanban board
- Arrivals & departures table
- Revenue chart and occupancy stats
- Safety panel: CCTV grid, incident history, radio comms log
- Maintenance feed

### Backend (Supabase)
- PostgreSQL with Row-Level Security across all tables
- Realtime subscriptions for room status, requests, and SOS
- 13 Edge Functions covering the full ops workflow
- AI review sentiment analysis via `analyze-review`
- Stripe webhook integration for invoice payments
- SMS notifications via `send-booking-sms`

## Tech Stack

- **Frontend:** React Native (Expo Router), Next.js 14, Tailwind CSS
- **Backend:** Supabase (PostgreSQL, Auth, Realtime, Edge Functions, Storage)
- **Payments:** Stripe
- **Monorepo:** Turborepo + npm workspaces
- **Language:** TypeScript throughout

## Getting Started

### Prerequisites

- Node.js >= 20
- npm >= 10
- [Supabase CLI](https://supabase.com/docs/guides/cli)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)

### 1. Install dependencies

```bash
npm install
```

### 2. Set up Supabase

```bash
supabase start
supabase db push
```

This runs all migrations in order:
- `001_initial_schema.sql` — core tables
- `002_indexes.sql` — performance indexes
- `003_rls_policies.sql` — row-level security
- `004_seed_demo.sql` — demo data

### 3. Configure environment variables

**Mobile** — copy `apps/mobile/.env.example` to `apps/mobile/.env`:
```
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

**Web** — copy `apps/web/.env.example` to `apps/web/.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 4. Run the apps

```bash
# Run everything (web + mobile) in parallel
npm run dev

# Or individually
cd apps/web && npm run dev       # http://localhost:3000
cd apps/mobile && npx expo start # Expo dev server
```

## Edge Functions

| Function | Purpose |
|---|---|
| `ai-concierge` | AI chat responses for guests |
| `analyze-review` | Sentiment analysis on guest reviews |
| `assign-housekeeping` | Auto-assign housekeeping tasks to available staff |
| `checkin` | Process guest check-in, issue digital room key |
| `checkout` | Process check-out, trigger invoice generation |
| `checkout-invoice` | Generate and finalize invoice line items |
| `complete-task` | Mark housekeeping/maintenance task done |
| `guest-register` | Register new guest profile |
| `place-order` | Submit F&B order |
| `send-booking-sms` | SMS confirmation on booking |
| `service-request` | Create/update guest service requests |
| `sos-trigger` | Trigger tiered SOS alert with location |
| `sos-resolve` | Acknowledge and resolve SOS alert |
| `stripe-webhook` | Handle Stripe payment events |

Deploy all Edge Functions:
```bash
supabase functions deploy
```

## Project Structure

```
staysync/
├── apps/
│   ├── mobile/          # Expo React Native app
│   │   └── app/
│   │       ├── (guest)/ # Guest-facing screens
│   │       ├── (staff)/ # Staff-facing screens
│   │       └── auth/    # Auth screens
│   └── web/             # Next.js admin dashboard
│       └── src/
│           ├── components/
│           │   ├── overview/   # Dashboard stats & charts
│           │   ├── rooms/      # Room grid & housekeeping
│           │   ├── guests/     # Guest management
│           │   └── safety/     # SOS & CCTV panels
│           └── lib/supabase/
├── packages/
│   └── shared/          # Shared types, utils, constants
└── supabase/
    ├── functions/       # 14 Edge Functions
    └── migrations/      # 4 ordered SQL migration files
```

## User Roles

| Role | Access |
|---|---|
| `guest` | Mobile guest app only |
| `front_desk` | Check-in/out, bookings, service requests |
| `housekeeping` | Task queue, room status updates |
| `maintenance` | Maintenance requests and room repairs |
| `manager` | Full admin dashboard |
| `super_admin` | All access including hotel configuration |

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Commit your changes: `git commit -m "feat: add your feature"`
4. Push to your branch: `git push origin feat/your-feature`
5. Open a Pull Request

### Reporting Issues

Please use [GitHub Issues](../../issues) to report bugs or request features. Include:
- Steps to reproduce
- Expected vs actual behavior
- App/platform (mobile/web)
- Relevant logs or screenshots

## License

MIT
  