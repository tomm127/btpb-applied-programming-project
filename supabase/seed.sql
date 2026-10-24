-- Optional local development seed data for BTPB v0.2.
-- Intentionally minimal. Real tournament creation will move through the Admin UI.

insert into public.tournaments (
  name,
  status,
  default_language,
  expected_teams,
  table_count,
  match_duration_seconds
)
values (
  'BTPB Demo Tournament',
  'draft',
  'en',
  16,
  3,
  420
);
