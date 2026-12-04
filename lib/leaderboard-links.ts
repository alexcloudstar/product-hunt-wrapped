import type { TPersonaKey } from './personas';
import { WRAP_YEAR } from './year';

export type TLeaderboardSort = 'votes' | 'rank' | 'launches';

export type TLeaderboardFilter = { sort: TLeaderboardSort; persona: TPersonaKey | null };

const LEADERBOARD_PATH = '/leaderboard';
export const DEFAULT_LEADERBOARD_SORT: TLeaderboardSort = 'votes';

const SORT_PARAM = 'sort';
const PERSONA_PARAM = 'persona';
const DEFAULT_FILTER: TLeaderboardFilter = { sort: DEFAULT_LEADERBOARD_SORT, persona: null };

export function buildLeaderboardHref(year: number, { sort, persona }: TLeaderboardFilter): string {
  const params = new URLSearchParams();
  if (sort !== DEFAULT_LEADERBOARD_SORT) params.set(SORT_PARAM, sort);
  if (persona !== null) params.set(PERSONA_PARAM, persona);
  const query = params.toString();
  return query ? `${LEADERBOARD_PATH}/${year}?${query}` : `${LEADERBOARD_PATH}/${year}`;
}

export const getLeaderboardYearPath = (year: number): string =>
  buildLeaderboardHref(year, DEFAULT_FILTER);

export const CURRENT_LEADERBOARD_PATH = getLeaderboardYearPath(WRAP_YEAR);
