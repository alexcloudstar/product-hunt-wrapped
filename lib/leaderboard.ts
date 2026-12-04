import { formatCount, pluralize } from './format-count';
import { DEFAULT_LEADERBOARD_SORT, type TLeaderboardSort } from './leaderboard-links';
import type { TLeaderboardPosition } from './leaderboard-position';
import { getPersonaLabel, selectPersona, type TPersona, type TPersonaKey } from './personas';
import { isPublicSnapshotVisible, toYearSummary, type TSnapshotStats } from './public-profile';
import { isRevealableYear } from './reveal';

export type TLeaderboardMaker = TSnapshotStats & {
  username: string;
  name: string | null;
  avatarUrl: string | null;
};

type TLeaderboardEntry = TLeaderboardMaker & { persona: TPersona };

export type TRankedEntry = TLeaderboardEntry & { rank: number };

export type TPersonaCount = { key: TPersonaKey; name: string; count: number };

type TYearVisibilityGroup = {
  year: number;
  isOptedOut: boolean;
  hasPublicConsent: boolean;
  isRevealed: boolean;
  count: number;
};

export type TLeaderboardYear = { year: number; count: number };

type TVoteStanding = { username: string; votesReceived: number };

export type TPositionRow = TVoteStanding & { year: number };

export const LEADERBOARD_TAG = 'leaderboard';
export const LEADERBOARD_CACHE_SECONDS = 60;
export const LEADERBOARD_REVALIDATE_PROFILE = 'max';
export const LEADERBOARD_VIEW_LIMIT = 100;
const MIN_RARITY_SAMPLE = 50;
export const MIN_SHOWN_PERCENT = 1;
export const LEADERBOARD_SORTS: TLeaderboardSort[] = ['votes', 'rank', 'launches'];
export const LISTED_PERSONAS: TPersonaKey[] = [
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
const SORTS_AFTER = 1;
const SORTS_BEFORE = -1;
const NO_THUMBNAIL = null;
const NO_POSITIONS: Record<number, TLeaderboardPosition> = {};

const isListedPersona = (value: unknown): value is TPersonaKey =>
  typeof value === 'string' && LISTED_PERSONAS.some(key => key === value);

const isLeaderboardSort = (value: unknown): value is TLeaderboardSort =>
  typeof value === 'string' && LEADERBOARD_SORTS.some(sort => sort === value);

export function parseLeaderboardYear(raw: string, currentYear: number): number | null {
  if (!YEAR_PARAM_PATTERN.test(raw)) return null;
  const year = Number(raw);
  return isRevealableYear(year, currentYear) ? year : null;
}

export const parseLeaderboardSort = (raw: unknown): TLeaderboardSort =>
  isLeaderboardSort(raw) ? raw : DEFAULT_LEADERBOARD_SORT;

export const parsePersonaFilter = (raw: unknown): TPersonaKey | null =>
  isListedPersona(raw) ? raw : null;

export const toLeaderboardEntries = (makers: TLeaderboardMaker[]): TLeaderboardEntry[] =>
  makers.map(maker => ({
    ...maker,
    persona: selectPersona(toYearSummary(maker, NO_THUMBNAIL)),
  }));

const compareVotes = (a: TLeaderboardMaker, b: TLeaderboardMaker): number =>
  b.votesReceived - a.votesReceived;

const compareBestDay = (a: TLeaderboardMaker, b: TLeaderboardMaker): number => {
  if (a.bestDailyRank === b.bestDailyRank) return EQUAL;
  if (a.bestDailyRank === null) return SORTS_AFTER;
  if (b.bestDailyRank === null) return SORTS_BEFORE;
  return a.bestDailyRank - b.bestDailyRank;
};

const SORT_COMPARATORS: Record<
  TLeaderboardSort,
  (a: TLeaderboardMaker, b: TLeaderboardMaker) => number
> = {
  votes: compareVotes,
  rank: (a, b) => compareBestDay(a, b) || b.numberOneCount - a.numberOneCount || compareVotes(a, b),
  launches: (a, b) => b.launches - a.launches || compareVotes(a, b),
};

const compareUsernames = (a: TVoteStanding, b: TVoteStanding): number => {
  if (a.username === b.username) return EQUAL;
  return a.username < b.username ? SORTS_BEFORE : SORTS_AFTER;
};

export function rankMakers(entries: TLeaderboardEntry[], sort: TLeaderboardSort): TRankedEntry[] {
  const compare = SORT_COMPARATORS[sort];
  const sorted = [...entries].sort((a, b) => compare(a, b) || compareUsernames(a, b));

  return sorted.reduce<TRankedEntry[]>((ranked, entry, index) => {
    const previous = ranked[index - 1];
    const isTied = previous !== undefined && compare(previous, entry) === EQUAL;
    ranked.push({ ...entry, rank: isTied ? previous.rank : index + FIRST_RANK });
    return ranked;
  }, []);
}

export const filterByPersona = (
  ranked: TRankedEntry[],
  persona: TPersonaKey | null,
): TRankedEntry[] =>
  persona === null ? ranked : ranked.filter(entry => entry.persona.key === persona);

export function countPersonas(entries: TLeaderboardEntry[]): TPersonaCount[] {
  return LISTED_PERSONAS.flatMap(key => {
    const matches = entries.filter(entry => entry.persona.key === key);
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

export async function loadLeaderboardPositions(
  rows: TPositionRow[],
  readPosition: (row: TPositionRow) => Promise<TLeaderboardPosition>,
  reportError: (error: unknown) => void,
): Promise<Record<number, TLeaderboardPosition>> {
  try {
    const positions = await Promise.all(
      rows.map(async row => [row.year, await readPosition(row)] as const),
    );
    return Object.fromEntries(positions);
  } catch (error) {
    reportError(error);
    return NO_POSITIONS;
  }
}

export function countVisibleByYear(
  groups: TYearVisibilityGroup[],
  currentYear: number,
): TLeaderboardYear[] {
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
  return [...counts].map(([year, count]) => ({ year, count })).sort((a, b) => b.year - a.year);
}

export const includeYear = (years: TLeaderboardYear[], year: number): TLeaderboardYear[] =>
  years.some(entry => entry.year === year)
    ? years
    : [...years, { year, count: 0 }].sort((a, b) => b.year - a.year);

export function formatLaunchedMakers(total: number, year: number): string {
  const noun = pluralize(total, 'maker', 'makers');
  return `${formatCount(total)} ${noun} who launched in ${year}`;
}
