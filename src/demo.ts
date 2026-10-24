import type { DemoMatch } from './types.ts';

export const demoMatches: DemoMatch[] = [
  {
    id: 'demo-1',
    home: 'Banana FC',
    away: 'Negroni',
    field: 'Table 1',
    status: 'playing',
  },
  {
    id: 'demo-2',
    home: 'Red Lions',
    away: 'Blue Rockets',
    field: 'Table 2',
    status: 'playing',
  },
  {
    id: 'demo-3',
    home: 'Banana FC',
    away: 'Red Lions',
    field: '—',
    status: 'queued',
    queuePosition: 3,
  },
];

export const demoPlayer = {
  team: 'Banana FC',
  opponent: 'Red Lions',
  field: 'Table 2',
  queuePosition: 3,
};
