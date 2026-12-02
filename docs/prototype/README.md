# BTPB — Real-Time Foosball Tournament Manager

Course project for **64323-01 Applied Programming Projects (HS 2026)**  
University of Basel — Tommaso Antonini


Live demo: https://btpb-applied-programming-project.pages.dev/

## Project idea

BTPB is a browser-based platform for running small foosball tournaments in near real time.

The planned system has three role-specific interfaces:

- **Admin** — full tournament control.
- **Player** — each team follows and later operates its own matches from a phone.
- **TV** — a read-only shared display for active tables, timers and the upcoming queue.

The one-page course proposal is included in [`docs/project-idea.pdf`](docs/project-idea.pdf).

## Current status — v0.2

Version 0.2 moves the project from a static interface prototype toward the first application/data foundation.

Implemented in this milestone:

- React + TypeScript + Vite application
- responsive Admin / Player / TV views
- English and Italian interface
- **English is the default language**
- language choice saved locally in the browser
- functional Admin tournament setup draft
- local persistence of the setup draft
- Player and TV views with clearly marked demo data
- optional Supabase client configuration
- first PostgreSQL tournament data model
- versioned SQL migration in `supabase/migrations`
- initial seed file for local development

The app still runs without a Supabase project. Remote database persistence, authentication, permissions and real-time synchronization are intentionally left for the next milestone.

## v0.2 data model

The first schema introduces:

- tournaments
- groups
- teams
- group membership
- fields/tables
- matches
- queue position
- match lifecycle states

Match states are designed for the future live workflow:

`scheduled → queued → called → ready → playing → awaiting_result → finished`

Additional exception states are included for postponed, cancelled and forfeit matches.

## Supabase configuration

Create a `.env` file from `.env.example`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_KEY
```

Do **not** commit secret keys.

The frontend currently only detects whether a Supabase project is configured. Database writes are not enabled yet because authentication and Row Level Security policies will be implemented together in the next milestone.

## Planned milestones

1. **v0.1 — Platform foundation**  
   Roles, responsive layout and EN/IT interface.

2. **v0.2 — Data foundation**  
   Tournament setup draft, Supabase client scaffold and first PostgreSQL migration.

3. **v0.3 — Connected tournament setup**  
   Supabase project, authentication/permissions and persistent Admin setup.

4. **v0.4 — Tournament engine**  
   Group schedule, queue and conflict-free table assignment.

5. **v0.5 — Player interactions**  
   Team association, match calls, countdown/timer and score entry.

6. **v0.6 — Live TV and real-time synchronization**  
   Active tables, timers and upcoming matches shared across devices.

7. **v0.7+ — Knockout and PWA features**  
   Qualification, bracket, notifications, offline resilience and installation.

8. **v1.0 — Real-world tournament test**  
   Run a complete tournament with friends and collect feedback.

## Tech direction

- React
- TypeScript
- Vite
- Supabase JS API
- PostgreSQL
- SQL migrations / RPC functions
- Supabase Auth and Storage
- Cloudflare deployment
- GitHub

## Development approach

This repository documents incremental development from a minimal course baseline toward a complete working prototype.

AI assistance may be used for prototyping, debugging and review, while architecture, program logic and tests remain understandable and documented.

## Run locally

```bash
npm install
npm run dev
```

Build:

```bash
npm run build
```
