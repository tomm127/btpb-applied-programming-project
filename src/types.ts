export type View = 'home' | 'admin' | 'player' | 'tv';

export type TournamentDraft = {
  name: string;
  expectedTeams: number;
  tableCount: number;
  matchDurationMinutes: number;
  updatedAt: string | null;
};

export type DemoMatch = {
  id: string;
  home: string;
  away: string;
  field: string;
  status: 'playing' | 'queued';
  queuePosition?: number;
};
