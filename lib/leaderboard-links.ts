import type { PersonaKey } from './personas';

export type LeaderboardSort = 'votes' | 'rank' | 'launches';

export type LeaderboardFilter = { sort: LeaderboardSort; persona: PersonaKey | null };

export const LEADERBOARD_PATH = '/leaderboard';
export const DEFAULT_LEADERBOARD_SORT: LeaderboardSort = 'votes';

const SORT_PARAM = 'sort';
const PERSONA_PARAM = 'persona';
const DEFAULT_FILTER: LeaderboardFilter = { sort: DEFAULT_LEADERBOARD_SORT, persona: null };

export function buildLeaderboardHref(year: number, { sort, persona }: LeaderboardFilter): string {
  const params = new URLSearchParams();
  if (sort !== DEFAULT_LEADERBOARD_SORT) params.set(SORT_PARAM, sort);
  if (persona !== null) params.set(PERSONA_PARAM, persona);
  const query = params.toString();
  return query ? `${LEADERBOARD_PATH}/${year}?${query}` : `${LEADERBOARD_PATH}/${year}`;
}

export const getLeaderboardYearPath = (year: number): string =>
  buildLeaderboardHref(year, DEFAULT_FILTER);
