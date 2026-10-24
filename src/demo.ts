import type { DemoMatch } from './types.ts';

export const demoMatches: DemoMatch[] = [
  {
    id: 'demo-1',
    home: 'Blue Falcons',
    away: 'Golden Lions',
    field: 'Table 1',
    status: 'playing',
  },
  {
    id: 'demo-2',
    home: 'Red Foxes',
    away: 'Green Rockets',
    field: 'Table 2',
    status: 'playing',
  },
  {
    id: 'demo-3',
    home: 'Blue Falcons',
    away: 'Red Foxes',
    field: '—',
    status: 'queued',
    queuePosition: 3,
  },
];

export const demoPlayer = {
  team: 'Blue Falcons',
  opponent: 'Red Foxes',
  field: 'Table 2',
  queuePosition: 3,
};