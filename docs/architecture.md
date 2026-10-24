# BTPB architecture — v0.2

## Role model

### Admin
Full tournament management. In v0.2 the Admin can already create and persist a local tournament setup draft.

### Player
Team-specific mobile interface. In v0.2 it contains demo data to establish the information hierarchy before real authentication and team association are introduced.

### TV
Read-only shared display. In v0.2 it previews active tables and the upcoming queue using demo data.

## Data model

The first PostgreSQL migration introduces:

`tournaments → groups / teams / fields → matches`

Group membership is represented separately through `group_teams`.

A match stores:

- stage
- home and away team
- lifecycle status
- queue position
- assigned field
- score
- call/start/finish timestamps

## Why Supabase is optional in v0.2

The frontend can be run without credentials so the repository is immediately reproducible.

When environment variables are present, the Supabase client is initialized. Database writes are intentionally postponed until the authentication and Row Level Security model is implemented, avoiding insecure temporary public write access.

## Next architectural step

v0.3 will connect the Admin setup to Supabase and introduce the first permission model. After that, the scheduling engine can be built on top of persistent tournament state.
