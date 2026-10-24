-- BTPB v0.2 — initial tournament data model
-- This migration defines the first database structure only.
-- Authentication and write policies will be introduced in a later milestone.

create extension if not exists pgcrypto;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'tournament_status') then
    create type public.tournament_status as enum ('draft', 'open', 'running', 'finished', 'archived');
  end if;

  if not exists (select 1 from pg_type where typname = 'match_status') then
    create type public.match_status as enum (
      'scheduled',
      'queued',
      'called',
      'ready',
      'playing',
      'awaiting_result',
      'finished',
      'postponed',
      'cancelled',
      'forfeit'
    );
  end if;
end
$$;

create table if not exists public.tournaments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  status public.tournament_status not null default 'draft',
  default_language text not null default 'en' check (default_language in ('en', 'it')),
  expected_teams integer not null default 16 check (expected_teams >= 2),
  table_count integer not null default 3 check (table_count >= 1),
  match_duration_seconds integer not null default 420 check (match_duration_seconds >= 60),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  name text not null,
  sort_order integer not null default 0,
  unique (tournament_id, name)
);

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  name text not null,
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (tournament_id, name)
);

create table if not exists public.group_teams (
  group_id uuid not null references public.groups(id) on delete cascade,
  team_id uuid not null references public.teams(id) on delete cascade,
  seed integer,
  primary key (group_id, team_id)
);

create table if not exists public.fields (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  name text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  unique (tournament_id, name)
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  group_id uuid references public.groups(id) on delete set null,
  stage text not null default 'group' check (stage in ('group', 'knockout', 'friendly')),
  home_team_id uuid not null references public.teams(id),
  away_team_id uuid not null references public.teams(id),
  status public.match_status not null default 'scheduled',
  queue_position integer,
  field_id uuid references public.fields(id) on delete set null,
  home_score integer check (home_score is null or home_score >= 0),
  away_score integer check (away_score is null or away_score >= 0),
  called_at timestamptz,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now(),
  check (home_team_id <> away_team_id)
);

create index if not exists matches_tournament_status_idx
  on public.matches (tournament_id, status);

create index if not exists matches_queue_idx
  on public.matches (tournament_id, queue_position)
  where queue_position is not null;

alter table public.tournaments enable row level security;
alter table public.groups enable row level security;
alter table public.teams enable row level security;
alter table public.group_teams enable row level security;
alter table public.fields enable row level security;
alter table public.matches enable row level security;

comment on table public.tournaments is 'Top-level tournament settings and lifecycle.';
comment on table public.matches is 'Group/knockout matches, queue position, assigned field and result state.';
