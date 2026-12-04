import 'server-only';

import { and, count, eq, isNotNull, sql, type SQL } from 'drizzle-orm';
import { unstable_cache } from 'next/cache';

import { db, makers_table, wrap_snapshots } from '@/db';
import { LEADERBOARD_MAKER_COLUMNS } from '@/lib/server/snapshot-columns';
import {
  countVisibleByYear,
  LEADERBOARD_CACHE_SECONDS,
  LEADERBOARD_TAG,
  LEADERBOARD_VIEW_LIMIT,
  loadLeaderboardPositions,
  type TLeaderboardYear,
  type TPositionRow,
} from '@/lib/leaderboard';
import type { TLeaderboardSort } from '@/lib/leaderboard-links';
import type { TLeaderboardPosition } from '@/lib/leaderboard-position';
import {
  isRevealRequired,
  LEADERBOARD_SORT_ORDER,
  summarizePersonas,
  toFilteredLeaderboardView,
  toLeaderboardPosition,
  toTopLeaderboardView,
  type TLeaderboardView,
  type TPersonaSummary,
  type TPositionCounts,
  type TSortField,
  type TSortTerm,
} from '@/lib/leaderboard-query';
import {
  getYearMakerCount,
  MARQUEE_MAKER_LIMIT,
  pickMarqueeYear,
  PREVIOUS_YEAR_OFFSET,
  type TMarqueeMakers,
} from '@/lib/marquee';
import { loadPersonaRarity, type TPersonaRarity } from '@/lib/persona-rarity';
import type { TPersonaKey } from '@/lib/personas';
import { WRAP_YEAR } from '@/lib/year';

const YEARS_CACHE_KEY = 'leaderboard-years';
const PERSONA_SUMMARY_CACHE_KEY = 'leaderboard-persona-summary';
const VIEW_CACHE_KEY = 'leaderboard-view';
const TOP_USERNAMES_CACHE_KEY = 'leaderboard-top-usernames';
const POSITION_CACHE_KEY = 'leaderboard-position';
export const LEADERBOARD_CACHE_OPTIONS = {
  tags: [LEADERBOARD_TAG],
  revalidate: LEADERBOARD_CACHE_SECONDS,
};
const MARQUEE_SORT: TLeaderboardSort = 'votes';
const NO_POSITION_COUNTS: TPositionCounts = { ahead: 0, others: 0 };

const hasPublicConsent = sql<boolean>`${makers_table.public_consent_at} is not null`;
const isRevealed = sql<boolean>`${wrap_snapshots.revealedAt} is not null`;

const SORT_COLUMNS = {
  votesReceived: wrap_snapshots.votesReceived,
  bestDailyRank: wrap_snapshots.bestDailyRank,
  numberOneCount: wrap_snapshots.numberOneCount,
  launches: wrap_snapshots.launches,
} satisfies Record<TSortField, unknown>;

const USERNAME_ORDER = sql`${wrap_snapshots.username} collate "C" asc`;

const toOrderTerm = ({ field, direction }: TSortTerm): SQL =>
  direction === 'asc'
    ? sql`${SORT_COLUMNS[field]} asc nulls last`
    : sql`${SORT_COLUMNS[field]} desc nulls last`;

const getOrderBy = (sort: TLeaderboardSort): SQL[] => [
  ...LEADERBOARD_SORT_ORDER[sort].map(toOrderTerm),
  USERNAME_ORDER,
];

const isVisibleInYear = (year: number) =>
  and(
    eq(wrap_snapshots.year, year),
    eq(makers_table.leaderboard_opt_out, false),
    isNotNull(makers_table.public_consent_at),
    isRevealRequired(year, WRAP_YEAR) ? isNotNull(wrap_snapshots.revealedAt) : undefined,
  );

const selectVisibleMakers = (year: number) =>
  db
    .select(LEADERBOARD_MAKER_COLUMNS)
    .from(wrap_snapshots)
    .innerJoin(makers_table, eq(makers_table.username, wrap_snapshots.username))
    .where(isVisibleInYear(year));

const selectTopMakers = (year: number, sort: TLeaderboardSort, limit: number) =>
  selectVisibleMakers(year)
    .orderBy(...getOrderBy(sort))
    .limit(limit);

const readYearVisibilityGroups = () =>
  db
    .select({
      year: wrap_snapshots.year,
      isOptedOut: makers_table.leaderboard_opt_out,
      hasPublicConsent,
      isRevealed,
      count: count(),
    })
    .from(wrap_snapshots)
    .innerJoin(makers_table, eq(makers_table.username, wrap_snapshots.username))
    .groupBy(wrap_snapshots.year, makers_table.leaderboard_opt_out, hasPublicConsent, isRevealed);

const readPositionCounts = async (
  year: number,
  username: string,
  votesReceived: number,
): Promise<TPositionCounts> => {
  const isOtherMaker = sql`${wrap_snapshots.username} <> ${username}`;
  const [counts] = await db
    .select({
      ahead:
        sql<number>`count(*) filter (where ${isOtherMaker} and ${wrap_snapshots.votesReceived} > ${votesReceived})`.mapWith(
          Number,
        ),
      others: sql<number>`count(*) filter (where ${isOtherMaker})`.mapWith(Number),
    })
    .from(wrap_snapshots)
    .innerJoin(makers_table, eq(makers_table.username, wrap_snapshots.username))
    .where(isVisibleInYear(year));

  return counts ?? NO_POSITION_COUNTS;
};

const loadLeaderboardYears = async (): Promise<TLeaderboardYear[]> =>
  countVisibleByYear(await readYearVisibilityGroups(), WRAP_YEAR);

const loadPersonaSummary = async (year: number): Promise<TPersonaSummary> =>
  summarizePersonas(await selectVisibleMakers(year));

const loadTopUsernames = async (year: number): Promise<string[]> => {
  const makers = await selectTopMakers(year, MARQUEE_SORT, MARQUEE_MAKER_LIMIT);
  return makers.map(maker => maker.username);
};

const loadPosition = async (
  year: number,
  username: string,
  votesReceived: number,
): Promise<TLeaderboardPosition> =>
  toLeaderboardPosition(await readPositionCounts(year, username, votesReceived));

export const getLeaderboardYears = unstable_cache(
  loadLeaderboardYears,
  [YEARS_CACHE_KEY],
  LEADERBOARD_CACHE_OPTIONS,
);

const getPersonaSummary = unstable_cache(
  loadPersonaSummary,
  [PERSONA_SUMMARY_CACHE_KEY],
  LEADERBOARD_CACHE_OPTIONS,
);

const getTopUsernames = unstable_cache(
  loadTopUsernames,
  [TOP_USERNAMES_CACHE_KEY],
  LEADERBOARD_CACHE_OPTIONS,
);

const getPosition = unstable_cache(loadPosition, [POSITION_CACHE_KEY], LEADERBOARD_CACHE_OPTIONS);

const loadLeaderboardView = async (
  year: number,
  sort: TLeaderboardSort,
  persona: TPersonaKey | null,
): Promise<TLeaderboardView> => {
  if (persona !== null) {
    return toFilteredLeaderboardView(await selectVisibleMakers(year), sort, persona);
  }
  const [topMakers, summary] = await Promise.all([
    selectTopMakers(year, sort, LEADERBOARD_VIEW_LIMIT),
    getPersonaSummary(year),
  ]);
  return toTopLeaderboardView(topMakers, sort, summary);
};

export const getLeaderboardView = unstable_cache(
  loadLeaderboardView,
  [VIEW_CACHE_KEY],
  LEADERBOARD_CACHE_OPTIONS,
);

export async function getMarqueeMakers(): Promise<TMarqueeMakers | null> {
  const years = await getLeaderboardYears();
  const year = pickMarqueeYear(
    WRAP_YEAR,
    getYearMakerCount(years, WRAP_YEAR),
    getYearMakerCount(years, WRAP_YEAR - PREVIOUS_YEAR_OFFSET),
  );
  if (year === null) return null;

  return { year, usernames: await getTopUsernames(year) };
}

const reportPositionsError = (error: unknown): void => {
  console.error('Failed to read leaderboard positions', error);
};

export const getLeaderboardPositions = (
  rows: TPositionRow[],
): Promise<Record<number, TLeaderboardPosition>> =>
  loadLeaderboardPositions(
    rows,
    row => getPosition(row.year, row.username, row.votesReceived),
    reportPositionsError,
  );

const reportRarityError = (error: unknown): void => {
  console.error('Failed to read persona rarity', error);
};

export const getPersonaRarity = (years: number[]): Promise<TPersonaRarity> =>
  loadPersonaRarity(years, getPersonaSummary, reportRarityError);
