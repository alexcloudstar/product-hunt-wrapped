import {
  countPersonas,
  filterByPersona,
  LEADERBOARD_VIEW_LIMIT,
  rankMakers,
  toLeaderboardEntries,
  type TLeaderboardMaker,
  type TPersonaCount,
  type TRankedEntry,
} from './leaderboard';
import type { TLeaderboardSort } from './leaderboard-links';
import type { TLeaderboardPosition } from './leaderboard-position';
import type { TPersonaKey } from './personas';

export type TSortField = 'votesReceived' | 'bestDailyRank' | 'numberOneCount' | 'launches';

export type TSortTerm = { field: TSortField; direction: 'asc' | 'desc' };

export type TPersonaSummary = { total: number; personaCounts: TPersonaCount[] };

export type TLeaderboardView = TPersonaSummary & { rows: TRankedEntry[]; matchCount: number };

export type TPositionCounts = { ahead: number; others: number };

const MOST_VOTES_FIRST: TSortTerm = { field: 'votesReceived', direction: 'desc' };
const FIRST_RANK = 1;
const VIEWER_COUNT = 1;

export const LEADERBOARD_SORT_ORDER: Record<TLeaderboardSort, TSortTerm[]> = {
  votes: [MOST_VOTES_FIRST],
  rank: [
    { field: 'bestDailyRank', direction: 'asc' },
    { field: 'numberOneCount', direction: 'desc' },
    MOST_VOTES_FIRST,
  ],
  launches: [{ field: 'launches', direction: 'desc' }, MOST_VOTES_FIRST],
};

export const isRevealRequired = (year: number, currentYear: number): boolean => year >= currentYear;

export function summarizePersonas(makers: TLeaderboardMaker[]): TPersonaSummary {
  const entries = toLeaderboardEntries(makers);
  return { total: entries.length, personaCounts: countPersonas(entries) };
}

export const toTopLeaderboardView = (
  topMakers: TLeaderboardMaker[],
  sort: TLeaderboardSort,
  { total, personaCounts }: TPersonaSummary,
): TLeaderboardView => ({
  total,
  personaCounts,
  rows: rankMakers(toLeaderboardEntries(topMakers), sort).slice(0, LEADERBOARD_VIEW_LIMIT),
  matchCount: total,
});

export function toFilteredLeaderboardView(
  makers: TLeaderboardMaker[],
  sort: TLeaderboardSort,
  persona: TPersonaKey | null,
): TLeaderboardView {
  const entries = toLeaderboardEntries(makers);
  const matches = filterByPersona(rankMakers(entries, sort), persona);
  return {
    total: entries.length,
    personaCounts: countPersonas(entries),
    rows: matches.slice(0, LEADERBOARD_VIEW_LIMIT),
    matchCount: matches.length,
  };
}

export const toLeaderboardPosition = ({
  ahead,
  others,
}: TPositionCounts): TLeaderboardPosition => ({
  rank: ahead + FIRST_RANK,
  total: others + VIEWER_COUNT,
});
