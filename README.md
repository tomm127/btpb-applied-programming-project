# BTPB — Real-Time Foosball Tournament Manager

**Tommaso Antonini · Applied Programming Projects (64323-01), HS 2026 · University of Basel**

[Live application](https://btpbiliardino.tommyanto2002.workers.dev/?choose=1) · [Original project proposal](docs/project-idea.pdf) · [Technical architecture](docs/architecture.md) · [Development repository](https://github.com/tomm127/baby-ti-porto-al-biliardino)

BTPB is a mobile-first progressive web application for organizing foosball tournaments. Instead of asking one organizer to continually calculate schedules, call teams, track table availability and collect scores, the system coordinates these tasks through a shared database-backed tournament engine.

This course submission is a snapshot of the working application (package version 0.9.0), rather than the initial static prototype. The original course repository and its history are retained. The source revision is [`7623deed`](https://github.com/tomm127/baby-ti-porto-al-biliardino/commit/7623deedabc9038ef2e733e606406f648d0f9207).

## Interfaces and workflow

| Interface | Responsibilities | Route |
| --- | --- | --- |
| Administrator | Configure teams, groups, fields and rules; start the tournament; supervise the queue, matches, results and exceptions. | `/admin` |
| Player | Join a team, view the queue and standings, receive match calls, operate the countdown/timer and confirm scores. | `/tournament/:slug` and `/tournament/:slug/match/:matchId` |
| Shared display | Read-only presentation of live fields, timers, queue, standings and knockout bracket. | `/screen/:slug` |

The landing page lists active tournaments. English is the default interface language; users can switch to Italian, with the preference stored on the device. The application is designed for installation as a PWA. The existing winners archive remains outside the scope of further development and validation for this submission.

### Tournament engine

- Round-robin group scheduling using the circle method, including odd-sized groups.
- Sequential or rotating group order and automatic assignment of the first **eligible** queued match to each free active field. A match involving a busy team is skipped without removing it from the queue.
- Server-authoritative match lifecycle, synchronized countdown and timer, pause/resume, validated score submission and administrator-only corrections.
- Group ranking by points, goal difference, goals scored, head-to-head and stable lot order. Global qualification seeding uses per-match statistics to account for unequal group sizes.
- Automatic knockout generation and winner propagation, with byes and an optional third-place match.
- Web Push match calls, local cached snapshots during network interruptions and reconnection refresh. Offline writes are intentionally not queued.

## Architecture

React and TypeScript provide the browser interfaces; Vite builds the PWA. Supabase provides PostgreSQL, authentication, Row Level Security, storage and an Edge Function for Web Push. Cloudflare hosts the frontend over HTTPS. The authoritative tournament state and state transitions reside in PostgreSQL; TypeScript implements scheduling utilities and independently testable domain logic.

The application uses periodic snapshot RPCs rather than a WebSocket-based real-time subscription. During an active tournament, the player overview refreshes approximately every 15 seconds and the match, admin and TV views approximately every 3 seconds, subject to request duration and browser behavior. Timers are rendered locally using server clock calibration.

See [architecture.md](docs/architecture.md) for the scheduling algorithm, transaction model, data flow and security decisions.

## Evidence and validation

| Check | Result / scope |
| --- | --- |
| GitHub Actions | [Build and test succeeded](https://github.com/tomm127/baby-ti-porto-al-biliardino/actions/runs/45580956499) for the source revision above. The suite includes 40 test cases across scheduling, ranking, polling, language, push endpoint and score validation. |
| TypeScript queue simulation | 100 teams, 450 group matches per ordering mode; both rotation and sequential modes tested with no team/field overlaps. |
| SQL integration smoke test | Two small tournament scenarios passed on the deployed database, including progression, timers, cancellations and byes. |
| SQL 24-team benchmark | Completed a tournament with 48 played matches and four byes; no live overlap. |
| SQL 100-team sampled benchmark | 450 scheduled matches, eight fields, 12 submitted results and snapshot checks; passed. |

The SQL tests use synthetic fixtures and roll back their fixture rows. The reported database tests passed before migration 024. The complete 100-team SQL run exceeded the SQL Editor upstream timeout; the sampled benchmark subsequently passed. No latency figures or concurrent-client capacity claims are made because measured timings and a concurrent-client load test have not been established here. Physical iPhone validation, notification delivery after the final Edge Function deployment and multi-device race testing remain outstanding.

## Run locally

Use Node.js 22.12 or newer in the Node 22 series and npm. The build and unit tests do not require database credentials.

```sh
npm ci
npm run test:engine
npm run build
```

For a connected development instance, copy `.env.example` to `.env.local` and supply values for a **separate test Supabase project**:

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
VITE_ADMIN_EMAIL=admin@example.com
VITE_VAPID_PUBLIC_KEY=YOUR_PUBLIC_VAPID_KEY
```

```sh
npm run dev
```

Open `http://localhost:5173`. The real application needs Supabase configuration and an available tournament; the public demo is a separate deployed instance, not a local mock. Do not use the production database for exploratory or destructive tests.

### Backend setup and reproducibility

The numbered SQL files in `supabase/migrations/` document the deployed schema and incremental changes through 024. For a fresh, disposable Supabase project, enable anonymous sign-in, review the migrations and apply them in ascending numerical order, separately as required by their transaction boundaries. Migrations 008–009 reconstruct previously deployed changes; the full fresh-install sequence has not yet been independently verified. Do not blindly replay this history on an existing production database. The SQL files under `supabase/reference/` and `tests/sql/` are not migrations.

Create an administrator using Supabase Auth and insert that Auth user's UUID into the `public.admin_users` table using the SQL Editor. The email in `VITE_ADMIN_EMAIL` must match that user. Never expose an admin password, service-role key or private VAPID key in the frontend or repository.

To enable Web Push, generate a VAPID key pair with `node scripts/generate-vapid.mjs`, configure the public key in the frontend and set `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` and `VAPID_SUBJECT` as Edge Function secrets. Deploy the complete `supabase/functions/send-push/` directory using the Supabase CLI, keeping JWT verification enabled. The function additionally verifies the user session and validates the endpoint provider. Use the supported browser and OS notification settings; on iOS, Web Push requires a supported installed Home Screen web app.

Production build output is `dist/`. Host it over HTTPS with SPA route fallback and the public assets intact. GitHub Actions checks the build and TypeScript tests on pushes and pull requests; it does not deploy the database or run privileged SQL tests.

## Repository map

```text
src/pages/                 Admin, player, shared screen and landing views
src/domain/                Scheduling, rankings, seeding and score validation
src/lib/                   API, authentication, polling, clock and push helpers
src/components/            Shared presentation components
public/                    PWA assets, service worker, icons and sound effects
supabase/migrations/        Versioned database schema and RPCs (001–024)
supabase/functions/         Server-side Web Push dispatcher
supabase/reference/         Historical function snapshot (reference only)
tests/                     TypeScript tests and browser layout check
tests/sql/                 Manual integration tests and benchmarks
docs/                      Proposal, architecture and archived prototype notes
.github/workflows/          Automated build and test workflow
```

The numbered `README_STEP*.md` files and earlier team-search notes are historical development records; use this README for the submission's current state. Sound-effect attribution is recorded in [`public/sounds/SOURCES.txt`](public/sounds/SOURCES.txt).

## Development approach

The project evolved incrementally from the original course proposal into a database-backed application. AI assistance was used for prototyping, implementation, debugging and review. The domain logic, authorization model, tests and documented limitations are the basis for evaluating the resulting implementation.
