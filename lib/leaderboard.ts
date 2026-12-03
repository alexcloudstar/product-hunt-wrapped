import { formatCount } from './format-count';
import { DEFAULT_LEADERBOARD_SORT, type LeaderboardSort } from './leaderboard-links';
import type { LeaderboardPosition } from './leaderboard-position';
import { getPersonaLabel, selectPersona, type Persona, type PersonaKey } from './personas';
import { isPublicSnapshotVisible, toYearSummary, type SnapshotStats } from './public-profile';
import { isRevealableYear } from './reveal';

export type LeaderboardMaker = SnapshotStats & {
  username: string;
  name: string | null;
  avatarUrl: string | null;
};

export type LeaderboardEntry = LeaderboardMaker & { persona: Persona };

export type RankedEntry = LeaderboardEntry & { rank: number };

export type PersonaCount = { key: PersonaKey; name: string; count: number };

export type YearVisibilityGroup = {
  year: number;
  isOptedOut: boolean;
  hasPublicConsent: boolean;
  isRevealed: boolean;
  count: number;
};

export type LeaderboardYear = { year: number; count: number };

export type VoteStanding = { username: string; votesReceived: number };

export type PositionRow = VoteStanding & { year: number };

export const LEADERBOARD_TAG = 'leaderboard';
export const LEADERBOARD_CACHE_SECONDS = 60;
export const LEADERBOARD_REVALIDATE_PROFILE = 'max';
export const LEADERBOARD_VIEW_LIMIT = 100;
export const MIN_RARITY_SAMPLE = 50;
export const MIN_SHOWN_PERCENT = 1;
export const LEADERBOARD_SORTS: LeaderboardSort[] = ['votes', 'rank', 'launches'];
export const LISTED_PERSONAS: PersonaKey[] = [
  'LEGEND',
  'GLOBAL',
  'CHAMPION',
  'PODIUM',
  'SHARPSHOOTER',
  'TOP_TEN',
  'BLITZSCALER',
  'SERIAL',
  'CONVERSATION',
  'STEADY',
  'ARCHITECT',
];

const YEAR_PARAM_PATTERN = /^\d{4}$/;
const PERCENT_SCALE = 100;
const BELOW_MIN_PERCENT_LABEL = '<1%';
const EQUAL = 0;
const FIRST_RANK = 1;
const VIEWER_COUNT = 1;
const SINGLE_MAKER = 1;
const SORTS_AFTER = 1;
const SORTS_BEFORE = -1;
const NO_THUMBNAIL = null;
const NO_POSITIONS: Record<number, LeaderboardPosition> = {};

const isListedPersona = (value: unknown): value is PersonaKey =>
  typeof value === 'string' && LISTED_PERSONAS.some((key) => key === value);

const isLeaderboardSort = (value: unknown): value is LeaderboardSort =>
  typeof value === 'string' && LEADERBOARD_SORTS.some((sort) => sort === value);

export function parseLeaderboardYear(raw: string, currentYear: number): number | null {
  if (!YEAR_PARAM_PATTERN.test(raw)) return null;
  const year = Number(raw);
  return isRevealableYear(year, currentYear) ? year : null;
}

export const parseLeaderboardSort = (raw: unknown): LeaderboardSort =>
  isLeaderboardSort(raw) ? raw : DEFAULT_LEADERBOARD_SORT;

export const parsePersonaFilter = (raw: unknown): PersonaKey | null =>
  isListedPersona(raw) ? raw : null;

export const toLeaderboardEntries = (makers: LeaderboardMaker[]): LeaderboardEntry[] =>
  makers.map((maker) => ({
    ...maker,
    persona: selectPersona(toYearSummary(maker, NO_THUMBNAIL)),
  }));

const compareVotes = (a: LeaderboardMaker, b: LeaderboardMaker): number =>
  b.votesReceived - a.votesReceived;

const compareBestDay = (a: LeaderboardMaker, b: LeaderboardMaker): number => {
  if (a.bestDailyRank === b.bestDailyRank) return EQUAL;
  if (a.bestDailyRank === null) return SORTS_AFTER;
  if (b.bestDailyRank === null) return SORTS_BEFORE;
  return a.bestDailyRank - b.bestDailyRank;
};

const SORT_COMPARATORS: Record<
  LeaderboardSort,
  (a: LeaderboardMaker, b: LeaderboardMaker) => number
> = {
  votes: compareVotes,
  rank: (a, b) =>
    compareBestDay(a, b) || b.numberOneCount - a.numberOneCount || compareVotes(a, b),
  launches: (a, b) => b.launches - a.launches || compareVotes(a, b),
};

const compareUsernames = (a: VoteStanding, b: VoteStanding): number => {
  if (a.username === b.username) return EQUAL;
  return a.username < b.username ? SORTS_BEFORE : SORTS_AFTER;
};

export function rankMakers(entries: LeaderboardEntry[], sort: LeaderboardSort): RankedEntry[] {
  const compare = SORT_COMPARATORS[sort];
  const sorted = [...entries].sort((a, b) => compare(a, b) || compareUsernames(a, b));

  return sorted.reduce<RankedEntry[]>((ranked, entry, index) => {
    const previous = ranked[index - 1];
    const isTied = previous !== undefined && compare(previous, entry) === EQUAL;
    ranked.push({ ...entry, rank: isTied ? previous.rank : index + FIRST_RANK });
    return ranked;
  }, []);
}

export const filterByPersona = (
  ranked: RankedEntry[],
  persona: PersonaKey | null,
): RankedEntry[] =>
  persona === null ? ranked : ranked.filter((entry) => entry.persona.key === persona);

export function countPersonas(entries: LeaderboardEntry[]): PersonaCount[] {
  return LISTED_PERSONAS.flatMap((key) => {
    const matches = entries.filter((entry) => entry.persona.key === key);
    const [first] = matches;
    return first ? [{ key, name: first.persona.name, count: matches.length }] : [];
  });
}

export const isRaritySample = (total: number): boolean => total >= MIN_RARITY_SAMPLE;

export const getSharePercent = (count: number, total: number): number =>
  Math.round((count / total) * PERCENT_SCALE);

export function formatPersonaShare(count: number, total: number): string {
  if (!isRaritySample(total)) return formatCount(count);
  const percent = getSharePercent(count, total);
  if (count > 0 && percent < MIN_SHOWN_PERCENT) return BELOW_MIN_PERCENT_LABEL;
  return `${percent}%`;
}

export { getPersonaLabel };

export function getLeaderboardPosition(
  pool: VoteStanding[],
  own: VoteStanding,
): LeaderboardPosition {
  const others = pool.filter((maker) => maker.username !== own.username);
  const ahead = others.filter((maker) => maker.votesReceived > own.votesReceived);
  return { rank: ahead.length + FIRST_RANK, total: others.length + VIEWER_COUNT };
}

export async function loadLeaderboardPositions(
  rows: PositionRow[],
  readPool: (year: number) => Promise<VoteStanding[]>,
  reportError: (error: unknown) => void,
): Promise<Record<number, LeaderboardPosition>> {
  try {
    const positions = await Promise.all(
      rows.map(async (row) => [row.year, getLeaderboardPosition(await readPool(row.year), row)] as const),
    );
    return Object.fromEntries(positions);
  } catch (error) {
    reportError(error);
    return NO_POSITIONS;
  }
}

export const getTopUsernames = (makers: VoteStanding[], limit: number): string[] =>
  [...makers]
    .sort((a, b) => b.votesReceived - a.votesReceived || compareUsernames(a, b))
    .slice(0, limit)
    .map((maker) => maker.username);

export function countVisibleByYear(
  groups: YearVisibilityGroup[],
  currentYear: number,
): LeaderboardYear[] {
  const counts = new Map<number, number>([[currentYear, 0]]);
  for (const group of groups) {
    const isVisible = isPublicSnapshotVisible(
      {
        year: group.year,
        isRevealed: group.isRevealed,
        isMakerOptedOut: group.isOptedOut,
        hasPublicConsent: group.hasPublicConsent,
      },
      currentYear,
    );
    if (isVisible) counts.set(group.year, (counts.get(group.year) ?? 0) + group.count);
  }
  return [...counts]
    .map(([year, count]) => ({ year, count }))
    .sort((a, b) => b.year - a.year);
}

export const includeYear = (years: LeaderboardYear[], year: number): LeaderboardYear[] =>
  years.some((entry) => entry.year === year)
    ? years
    : [...years, { year, count: 0 }].sort((a, b) => b.year - a.year);

export function formatLaunchedMakers(total: number, year: number): string {
  const noun = total === SINGLE_MAKER ? 'maker' : 'makers';
  return `${formatCount(total)} ${noun} who launched in ${year}`;
}
