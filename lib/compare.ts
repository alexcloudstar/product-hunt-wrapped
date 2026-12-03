import { formatCount } from './format-count';
import type { Persona } from './personas';
import {
  normalizeUsername,
  type PublicMaker,
  type PublicProfileResult,
} from './public-profile';
import type { YearSummary } from './year-summary';

export type CompareSide = 'left' | 'right';
export type ComparePair<T> = Record<CompareSide, T>;

export type CompareParams =
  | { status: 'invalid' }
  | { status: 'same'; username: string }
  | { status: 'pair'; usernames: ComparePair<string> };

export type CompareState =
  | {
      status: 'ready';
      usernames: ComparePair<string>;
      makers: ComparePair<PublicMaker>;
      sharedYears: number[];
    }
  | {
      status: 'no_shared_year';
      usernames: ComparePair<string>;
      makers: ComparePair<PublicMaker>;
    }
  | {
      status: 'pending';
      usernames: ComparePair<string>;
      pendingUsernames: string[];
    };

export type CompareResult = Exclude<CompareParams, { status: 'pair' }> | CompareState;

export type CompareStatRow = {
  label: string;
  values: ComparePair<string>;
  winner: CompareSide | null;
};

export type FriendCompareTarget =
  | { status: 'invalid' }
  | { status: 'self' }
  | { status: 'ready'; path: string };

type StatDirection = 'higher' | 'lower';

type NotReadyMetadata = {
  title: string;
  robots: { index: boolean; follow: boolean };
};

const NOT_INDEXED_ROBOTS = { index: false, follow: true };

export const COMPARE_SIDES: CompareSide[] = ['left', 'right'];

const COMPARE_PATH_PREFIX = '/compare';
const YEAR_QUERY_KEY = 'year';
const HANDLE_PREFIX = '@';
const VERSUS_SEPARATOR = ' vs ';
const HEADING_SEPARATOR = ' · ';
const YEAR_LIST_SEPARATOR = ', ';
const NO_VALUE_LABEL = '-';
const YEAR_PATTERN = /^\d{4}$/;
const STAT_LABELS = {
  launches: 'Launches',
  upvotes: 'Upvotes',
  bestDay: 'Best day',
  numberOnes: '#1 finishes',
};

const formatRank = (rank: number | null): string =>
  rank === null ? NO_VALUE_LABEL : `#${rank}`;

export const toHandle = (username: string): string => `${HANDLE_PREFIX}${username}`;

export function resolveCompareParams(rawLeft: string, rawRight: string): CompareParams {
  const left = normalizeUsername(rawLeft);
  const right = normalizeUsername(rawRight);
  if (left === null || right === null) return { status: 'invalid' };
  if (left === right) return { status: 'same', username: left };
  return { status: 'pair', usernames: { left, right } };
}

export function getStatWinner(
  left: number | null,
  right: number | null,
  direction: StatDirection,
): CompareSide | null {
  if (left === right) return null;
  if (left === null) return 'right';
  if (right === null) return 'left';
  const isLeftAhead = direction === 'higher' ? left > right : left < right;
  return isLeftAhead ? 'left' : 'right';
}

const toCountRow = (label: string, left: number, right: number): CompareStatRow => ({
  label,
  values: { left: formatCount(left), right: formatCount(right) },
  winner: getStatWinner(left, right, 'higher'),
});

const toRankRow = (
  label: string,
  left: number | null,
  right: number | null,
): CompareStatRow => ({
  label,
  values: { left: formatRank(left), right: formatRank(right) },
  winner: getStatWinner(left, right, 'lower'),
});

export function getCompareRows(left: YearSummary, right: YearSummary): CompareStatRow[] {
  return [
    toCountRow(STAT_LABELS.launches, left.launches, right.launches),
    toCountRow(STAT_LABELS.upvotes, left.upvotes, right.upvotes),
    toRankRow(STAT_LABELS.bestDay, left.bestDailyRank, right.bestDailyRank),
    toCountRow(STAT_LABELS.numberOnes, left.numberOneCount, right.numberOneCount),
  ];
}

export function getSharedYears(left: YearSummary[], right: YearSummary[]): number[] {
  const rightYears = new Set(right.map((summary) => summary.year));
  return left
    .map((summary) => summary.year)
    .filter((year) => rightYears.has(year))
    .sort((a, b) => b - a);
}

export function selectCompareYear(
  sharedYears: number[],
  requested: string | string[] | undefined,
): number {
  const [newestYear] = sharedYears;
  if (typeof requested !== 'string' || !YEAR_PATTERN.test(requested)) return newestYear;
  const requestedYear = Number(requested);
  return sharedYears.includes(requestedYear) ? requestedYear : newestYear;
}

export function resolveCompareState(
  requestedUsernames: ComparePair<string>,
  profiles: ComparePair<PublicProfileResult>,
): CompareState {
  const { left, right } = profiles;
  const usernames = {
    left: left.status === 'found' ? left.maker.username : requestedUsernames.left,
    right: right.status === 'found' ? right.maker.username : requestedUsernames.right,
  };
  if (left.status !== 'found' || right.status !== 'found') {
    const pendingUsernames = COMPARE_SIDES.filter(
      (side) => profiles[side].status !== 'found',
    ).map((side) => usernames[side]);
    return { status: 'pending', usernames, pendingUsernames };
  }

  const makers = { left: left.maker, right: right.maker };
  const sharedYears = getSharedYears(left.maker.years, right.maker.years);
  if (sharedYears.length === 0) return { status: 'no_shared_year', usernames, makers };
  return { status: 'ready', usernames, makers, sharedYears };
}

export function getYearPair(
  makers: ComparePair<PublicMaker>,
  year: number,
): ComparePair<YearSummary> | null {
  const left = makers.left.years.find((summary) => summary.year === year);
  const right = makers.right.years.find((summary) => summary.year === year);
  return left && right ? { left, right } : null;
}

export function getComparePath(left: string, right: string): string {
  return `${COMPARE_PATH_PREFIX}/${left}/${right}`;
}

export function getCompareYearPath(left: string, right: string, year: number): string {
  const query = new URLSearchParams({ [YEAR_QUERY_KEY]: String(year) });
  return `${getComparePath(left, right)}?${query}`;
}

export function getFriendCompareTarget(
  ownUsername: string,
  friendInput: string,
): FriendCompareTarget {
  const friend = normalizeUsername(friendInput.trim());
  if (friend === null) return { status: 'invalid' };
  const own = ownUsername.toLowerCase();
  if (friend === own) return { status: 'self' };
  return { status: 'ready', path: getComparePath(own, friend) };
}

export function getCompareTitle({ left, right }: ComparePair<string>): string {
  return `${toHandle(left)}${VERSUS_SEPARATOR}${toHandle(right)}`;
}

export function getCompareHeading(usernames: ComparePair<string>, year: number): string {
  return `${getCompareTitle(usernames)}${HEADING_SEPARATOR}${year}`;
}

export function getCompareDescription(
  { left, right }: ComparePair<Persona>,
  year: number,
): string {
  return `${left.name}${VERSUS_SEPARATOR}${right.name} on Product Hunt Wrapped ${year}`;
}

export function getNotReadyMetadata(usernames: ComparePair<string>): NotReadyMetadata {
  return { title: getCompareTitle(usernames), robots: NOT_INDEXED_ROBOTS };
}

export function getPendingLine(username: string): string {
  return `${toHandle(username)} hasn't wrapped yet or hasn't made their page public.`;
}

export function getWrappedYearsLine(username: string, years: number[]): string {
  return `${toHandle(username)} wrapped ${years.join(YEAR_LIST_SEPARATOR)}.`;
}
