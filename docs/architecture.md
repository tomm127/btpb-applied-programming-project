# BTPB — Technical architecture

Course submission · Applied Programming Projects · University of Basel · December 2026

This document describes the working application's source revision `7623deedabc9038ef2e733e606406f648d0f9207`. The database is the source of truth for live tournament state; the clients are views and command initiators, not independent authoritative tournament engines.

## 1. System overview

```mermaid
flowchart TD
  A[Administrator] --> P[React / TypeScript PWA]
  B[Player devices] --> P
  C[Shared TV display] --> P
  H[Cloudflare HTTPS static hosting] -. serves .-> P
  P <-->|Session / JWT| AUTH[Supabase Auth]
  P <-->|Snapshot RPCs / authorized commands| API[Supabase API]
  API <--> DB[(PostgreSQL: state, rules, RLS, RPCs)]
  P <-->|Team avatars| ST[Supabase Storage]
  DB --> O[Notification outbox]
  P -->|Authenticated dispatch request| E[send-push Edge Function]
  E <-->|Claim / complete jobs| O
  E --> W[Allowed Web Push providers]
  W --> SW[Browser service worker]
  SW --> B
  P <--> CACHE[Local snapshot and shell caches]
```

All three main interfaces use the same React application and shared domain/API modules. Supabase Auth supplies a persistent device identity for anonymous player sessions, and a password-authenticated identity for the administrator. The database, not the page URL or a frontend role flag, authorizes privileged operations.

## 2. Data model

```mermaid
erDiagram
  TOURNAMENTS ||--o{ GROUPS : contains
  TOURNAMENTS ||--o{ TEAMS : registers
  TOURNAMENTS ||--o{ FIELDS : provides
  TOURNAMENTS ||--o{ MATCHES : schedules
  GROUPS ||--o{ GROUP_TEAMS : contains
  TEAMS ||--o{ GROUP_TEAMS : belongs
  GROUPS o|--o{ MATCHES : group_stage
  FIELDS o|--o{ MATCHES : assigned_field
  TOURNAMENTS ||--o{ PLAYER_TEAM_ASSIGNMENTS : records
  TEAMS ||--o{ PLAYER_TEAM_ASSIGNMENTS : identifies
  TOURNAMENTS ||--o{ KNOCKOUT_ROUNDS : contains
  KNOCKOUT_ROUNDS o|--o{ MATCHES : knockout_stage
  MATCHES ||--o{ MATCH_EVENTS : records
  MATCHES ||--o{ NOTIFICATION_JOBS : triggers
```

This is a conceptual view of the primary relationships, not an exhaustive physical schema. Tournament settings and rule sets store format-specific configuration. Match rows store scheduled sequence, queue position, teams, assigned field, status, timer state, scores and source-match links. Additional tables support qualifiers, push subscriptions, audit records and PIN attempt limits. Authentication user identities reside in Supabase Auth; team membership is separately associated with a device and tournament. Team avatar images use Storage.

## 3. Scheduling and qualification

The group scheduler uses the circle method: for an odd number of teams, insert a bye placeholder, pair opposite positions, then rotate the participants while keeping one fixed. A group of n teams produces n(n−1)/2 actual matches. Group schedules are concatenated for sequential ordering or interleaved for rotating group order.

Example: ten groups of ten teams produce 10 × 45 = 450 group matches. This is the scale exercised in the sampled database benchmark and the TypeScript queue simulations.

Field assignment is performed by `engine_fill_free_fields` in PostgreSQL. Conceptually:

```text
Acquire the tournament transaction lock.
For each free active field in configured order:
    scan queued matches in priority order;
    select the first match whose teams are both unoccupied;
    if no eligible match exists, stop;
    assign the field and mark that match called;
    treat its two teams as occupied for subsequent assignments.
Enqueue relevant match-call and preparation notification jobs.
Commit the state changes together with the triggering operation.
```

A temporarily ineligible match remains in its queue position. This avoids assigning one team to two fields while allowing independent matches to progress. A unique partial index enforces one live match per field; team exclusivity is checked by the assignment logic. The TypeScript reference implementation lives in `src/domain/queue.ts`.

After every scheduled group match has a valid terminal result (finished or forfeit), the engine ranks teams. Ties are resolved by points, goal difference, goals scored, head-to-head mini-table and stable lot order. The best configured number of teams in each group qualify. Global seeding normalizes points, goal difference and goals scored by matches played. The knockout bracket uses a power-of-two size and grants missing seed slots as byes to the highest seeds. Winner links populate the next round, with optional third-place participation from semifinal losers. Advancement waits for the earliest unresolved main-bracket round. A cancelled required match deliberately blocks advancement until a valid result is supplied.

## 4. Match lifecycle and concurrency

```mermaid
stateDiagram-v2
  [*] --> scheduled
  scheduled --> queued
  queued --> called
  called --> ready
  called --> playing
  ready --> playing
  playing --> awaiting_result: time expires / end early
  awaiting_result --> finished: valid score
  playing --> finished: valid score after countdown
  called --> queued: admin postpones
  playing --> queued: admin postpones
  queued --> cancelled: admin cancels
  playing --> cancelled: admin cancels
  playing --> forfeit: admin records forfeit
  cancelled --> finished: admin supplies valid result
```

The diagram highlights common transitions and representative administrative exceptions; it is not an exhaustive RPC permission matrix. Pause/resume is timer state within `playing`, not a separate lifecycle status. Administrative direct score entry, corrections and withdrawal operations have additional guards.

The authoritative RPCs validate roles, match state and inputs. Tournament-scoped transaction advisory locks serialize queue-affecting actions; the audited match mutations acquire the tournament lock before their target row lock. After acquiring locks, player-control operations recheck authorization. This reduces conflicting assignments and stale writes. Result submission checks the countdown and prevents a tied knockout result; after a valid terminal result, player submission is locked. The admin may correct a result subject to downstream bracket safety checks. Match events record significant state changes.

These are architectural safeguards, not proof of freedom from all concurrent-client races. The SQL test suite exercises sequential operations, and a live concurrent multi-device test remains outstanding.

## 5. Synchronization and offline behavior

`get_tournament_snapshot` and `get_tournament_snapshot_by_id` bundle the data needed by clients rather than requiring separate API requests for each table. Snapshots contain tournament state, team assignment and the server timestamp, but not team PIN hashes.

- Player overview: 15-second polling interval.
- Match, active admin and TV views: 3-second polling interval.
- Polling schedules the next automatic refresh after the current refresh finishes; initial jitter and pausing noncritical hidden views reduce redundant work. A visible tab refreshes on return. Browser background throttling may affect polling.
- The browser estimates its clock offset using the server timestamp and request midpoint. Countdown/timer rendering proceeds locally from authoritative timestamps, avoiding a database read for every displayed tick.
- The last valid snapshot is stored in local storage, and the service worker caches the application shell and fetched assets. If an already-loaded device temporarily loses connectivity, it can continue displaying cached data and its timer. Commands require connectivity; offline mutations are not queued. Reconnection triggers a fresh snapshot.

This approach trades immediate server-pushed state updates for a simpler request model. It is near-real-time, not a guarantee of instantaneous delivery or full offline operation. Clock estimates and cached information may be stale during outages.

## 6. Authorization and notifications

Row Level Security restricts access at table level. Privileged RPCs additionally check administrative membership or the caller's assignment to a participating team. Anonymous sign-in creates an authenticated device identity; this does not grant administrator privileges. Public/anonymous database-role execution of audited privileged RPCs was revoked, while the intended authenticated and service-role access remains. Optional team PINs are hashed and excluded from normal reads; claim attempts are rate-limited per user and per team. Five RLS policies were optimized without intentionally changing their authorization predicates in migration 024.

The database creates notification outbox records for preparation and field calls. `send-push` authenticates the invoking user, claims eligible work with server-side credentials, and sends encrypted Web Push requests. The final endpoint validator restricts delivery to the observed supported Apple, Google and Mozilla hosts over HTTPS. The service worker handles notifications and links back to a match or tournament. Browser permissions, OS settings and provider availability affect delivery. The current dispatcher is client-triggered, not an independently scheduled guaranteed-delivery worker; a job already claimed can become stale before delivery.

Frontend environment variables contain only public configuration. The service-role credential and private VAPID key are used on the server. No production database contents or credentials are required for the CI build.

## 7. Validation strategy and limits

The automated TypeScript suite tests scheduling, ranking, queue exclusivity, score input, language persistence, non-overlapping automatic polling and allowed Web Push endpoint validation. GitHub Actions runs `npm ci`, the unit suite and the production build. The source revision's workflow succeeded.

The manual PostgreSQL checks use transaction-scoped synthetic tournaments and the deployed RPCs. The small smoke test, full 24-team benchmark (48 played matches, four byes) and sampled 100-team benchmark (450 scheduled matches, 12 submitted results, eight fields) passed before migration 024. The full 100-team SQL run timed out at the SQL Editor gateway, and measured latency tables are unavailable. These results validate functional scenarios and a sample of larger tournament operations; they are not a simultaneous 100-user load test. See [`tests/sql/README.md`](../tests/sql/README.md).

The browser layout test is available at `/tests/match-layout-check.html` when using the Vite development server. Physical iOS testing, push delivery after the final deploy, concurrent device submissions and a fresh backend installation are still to be verified. No claim is made that the winners archive is fully validated or that the system is ready for unrestricted public production use.

## 8. Source pointers

| Concern | Main source |
| --- | --- |
| Round-robin, ordering and queue reference | `src/domain/roundRobin.ts`, `src/domain/queue.ts` |
| Ranking and seeding | `src/domain/standings.ts`, `src/domain/snapshotStandings.ts`, `src/domain/knockout.ts` |
| Authoritative assignment and knockout | Migrations 005 and 011; later changes in 018–021 |
| RPC restrictions, PIN protections and RLS | Migrations 015–017 and 024 |
| Snapshot and clock calibration | Migration 007; `src/lib/api.ts`, `src/lib/time.ts` |
| Refresh scheduling | `src/lib/polling.ts`, `src/lib/useTournamentPolling.ts` |
| Web Push | Migration 004, claim guards in 022, `supabase/functions/send-push/`, `public/sw.js` |
| CI and test cases | `.github/workflows/ci.yml`, `tests/` |
