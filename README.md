# BTPB — Real-Time Foosball Tournament Manager

Course project for **64323-01 Applied Programming Projects (HS 2026)**  
University of Basel — Tommaso Antonini

## Project idea

BTPB is a browser-based platform for running small foosball tournaments in near real time.

The planned system has three role-specific interfaces:

- **Admin** — full tournament control.
- **Player** — each team follows and later operates its own matches from a phone.
- **TV** — a read-only shared display for active tables, timers and the upcoming queue.

## Project proposal

The one-page course proposal is included in [`docs/project-idea.pdf`](docs/project-idea.pdf).

## Current status — v0.1

This repository starts with a deliberately small foundation:

- React + TypeScript + Vite
- responsive base layout
- separate Admin / Player / TV views
- English and Italian interface
- **English is the default language**
- language choice is saved locally in the browser

Tournament data and scheduling are not connected yet.

## Planned milestones

1. **Platform foundation** — roles, responsive layout, EN/IT interface.
2. **Data model** — Supabase, PostgreSQL, tournaments, teams, groups, tables and matches.
3. **Tournament engine** — group schedule, queue and conflict-free table assignment.
4. **Player interactions** — team association, match call, countdown/timer and score entry.
5. **Live TV** — active tables, timers and upcoming matches.
6. **Knockout phase** — qualification, seeding, bracket and optional third-place match.
7. **PWA features** — notifications, offline resilience and installable app.
8. **Real-world test** — run a complete tournament with friends and collect feedback.

## Tech direction

Planned stack: React, TypeScript, Vite, Supabase JS API, PostgreSQL, SQL/RPC functions, Supabase Auth/Storage, Cloudflare and GitHub.

## Development approach

This repository documents incremental development from a minimal course baseline toward a complete working prototype. AI assistance may be used for prototyping, debugging and review, while architecture, program logic and tests remain understandable and documented.

## Run locally

```bash
npm install
npm run dev
```

Build:

```bash
npm run build
```
