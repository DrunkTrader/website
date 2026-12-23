import data from './data/github.json';

export type State = 'merged' | 'open';
export const pulls = data.pulls as (Omit<(typeof data.pulls)[number], 'state'> & { state: State })[];
export const count = (state: State) => pulls.filter((pull) => pull.state === state).length;
export const repos = [...new Set(pulls.map((pull) => pull.repo))].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
export const ownerOf = (repo: string) => repo.split('/')[0]!;
