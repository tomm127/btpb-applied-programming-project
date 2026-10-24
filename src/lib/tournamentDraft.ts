import type { TournamentDraft } from '../types.ts';

const STORAGE_KEY = 'btpb:tournament-draft';

export const DEFAULT_TOURNAMENT_DRAFT: TournamentDraft = {
  name: 'BTPB Friends Tournament',
  expectedTeams: 16,
  tableCount: 3,
  matchDurationMinutes: 7,
  updatedAt: null,
};

export function loadTournamentDraft(): TournamentDraft {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_TOURNAMENT_DRAFT;

    const parsed = JSON.parse(raw) as Partial<TournamentDraft>;
    return {
      ...DEFAULT_TOURNAMENT_DRAFT,
      ...parsed,
    };
  } catch {
    return DEFAULT_TOURNAMENT_DRAFT;
  }
}

export function saveTournamentDraft(draft: TournamentDraft): TournamentDraft {
  const next = {
    ...draft,
    updatedAt: new Date().toISOString(),
  };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}
