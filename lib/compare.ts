import type { Metadata } from 'next';

import { STAT_LABELS } from '@/lib/copy/stat-labels';

import { formatCount, formatRank } from './format-count';
import type { TPersona } from './personas';
import { normalizeUsername, type TPublicMaker, type TPublicProfileResult } from './public-profile';
import {
  getBrandedTitle,
  SITE_OPEN_GRAPH_BASE,
  SITE_SHARE_DESCRIPTION,
  SITE_TWITTER_BASE,
} from './site-metadata';
import type { TYearSummary } from './year-summary';

export type TCompareSide = 'left' | 'right';
export type TComparePair<T> = Record<TCompareSide, T>;

type TCompareParams =
  | { status: 'invalid' }
  | { status: 'same'; username: string }
  | { status: 'pair'; usernames: TComparePair<string> };

export type TCompareState =
  | {
      status: 'ready';
      usernames: TComparePair<string>;
      makers: TComparePair<TPublicMaker>;
      sharedYears: number[];
    }
  | {
      status: 'no_shared_year';
      usernames: TComparePair<string>;
      makers: TComparePair<TPublicMaker>;
    }
  | {
      status: 'pending';
      usernames: TComparePair<string>;
      pendingUsernames: string[];
    };

export type TCompareResult = Exclude<TCompareParams, { status: 'pair' }> | TCompareState;

export type TCompareStatRow = {
  label: string;
  values: TComparePair<string>;
  winner: TCompareSide | null;
};

export type TFriendCompareTarget =
  { status: 'invalid' } | { status: 'self' } | { status: 'ready'; path: string };

type TStatDirection = 'higher' | 'lower';

type TNotReadyMetadata = {
  title: string;
  robots: { index: boolean; follow: boolean };
  openGraph: NonNullable<Metadata['openGraph']>;
  twitter: NonNullable<Metadata['twitter']>;
};

const NOT_INDEXED_ROBOTS = { index: false, follow: true };

export const COMPARE_SIDES: TCompareSide[] = ['left', 'right'];

const COMPARE_PATH_PREFIX = '/compare';
const YEAR_QUERY_KEY = 'year';
const HANDLE_PREFIX = '@';
const VERSUS_SEPARATOR = ' vs ';
const HEADING_SEPARATOR = ' · ';
const YEAR_LIST_SEPARATOR = ', ';
const YEAR_PATTERN = /^\d{4}$/;
export const toHandle = (username: string): string => `${HANDLE_PREFIX}${username}`;

export function resolveCompareParams(rawLeft: string, rawRight: string): TCompareParams {
  const left = normalizeUsername(rawLeft);
  const right = normalizeUsername(rawRight);
  if (left === null || right === null) return { status: 'invalid' };
  if (left === right) return { status: 'same', username: left };
  return { status: 'pair', usernames: { left, right } };
}

export function getStatWinner(
  left: number | null,
  right: number | null,
  direction: TStatDirection,
): TCompareSide | null {
  if (left === right) return null;
  if (left === null) return 'right';
  if (right === null) return 'left';
  const isLeftAhead = direction === 'higher' ? left > right : left < right;
  return isLeftAhead ? 'left' : 'right';
}

const toCountRow = (label: string, left: number, right: number): TCompareStatRow => ({
  label,
  values: { left: formatCount(left), right: formatCount(right) },
  winner: getStatWinner(left, right, 'higher'),
});

const toRankRow = (label: string, left: number | null, right: number | null): TCompareStatRow => ({
  label,
  values: { left: formatRank(left), right: formatRank(right) },
  winner: getStatWinner(left, right, 'lower'),
});

export function getCompareRows(left: TYearSummary, right: TYearSummary): TCompareStatRow[] {
  return [
    toCountRow(STAT_LABELS.launches, left.launches, right.launches),
    toCountRow(STAT_LABELS.upvotes, left.upvotes, right.upvotes),
    toRankRow(STAT_LABELS.bestDay, left.bestDailyRank, right.bestDailyRank),
    toCountRow(STAT_LABELS.numberOnes, left.numberOneCount, right.numberOneCount),
  ];
}

export function getSharedYears(left: TYearSummary[], right: TYearSummary[]): number[] {
  const rightYears = new Set(right.map(summary => summary.year));
  return left
    .map(summary => summary.year)
    .filter(year => rightYears.has(year))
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
  requestedUsernames: TComparePair<string>,
  profiles: TComparePair<TPublicProfileResult>,
): TCompareState {
  const { left, right } = profiles;
  const usernames = {
    left: left.status === 'found' ? left.maker.username : requestedUsernames.left,
    right: right.status === 'found' ? right.maker.username : requestedUsernames.right,
  };
  if (left.status !== 'found' || right.status !== 'found') {
    const pendingUsernames = COMPARE_SIDES.filter(side => profiles[side].status !== 'found').map(
      side => usernames[side],
    );
    return { status: 'pending', usernames, pendingUsernames };
  }

  const makers = { left: left.maker, right: right.maker };
  const sharedYears = getSharedYears(left.maker.years, right.maker.years);
  if (sharedYears.length === 0) return { status: 'no_shared_year', usernames, makers };
  return { status: 'ready', usernames, makers, sharedYears };
}

export function getYearPair(
  makers: TComparePair<TPublicMaker>,
  year: number,
): TComparePair<TYearSummary> | null {
  const left = makers.left.years.find(summary => summary.year === year);
  const right = makers.right.years.find(summary => summary.year === year);
  return left && right ? { left, right } : null;
}

export function getComparePath(left: string, right: string): string {
  return `${COMPARE_PATH_PREFIX}/${left}/${right}`;
}

const compareUsernames = (first: string, second: string): number =>
  first.toLowerCase().localeCompare(second.toLowerCase());

export function getCanonicalComparePath({ left, right }: TComparePair<string>): string {
  const [first, second] = [left, right].sort(compareUsernames);
  return getComparePath(first, second);
}

export function getCompareYearPath(left: string, right: string, year: number): string {
  const query = new URLSearchParams({ [YEAR_QUERY_KEY]: String(year) });
  return `${getComparePath(left, right)}?${query}`;
}

export function getFriendCompareTarget(
  ownUsername: string,
  friendInput: string,
): TFriendCompareTarget {
  const friend = normalizeUsername(friendInput.trim());
  if (friend === null) return { status: 'invalid' };
  const own = ownUsername.toLowerCase();
  if (friend === own) return { status: 'self' };
  return { status: 'ready', path: getComparePath(own, friend) };
}

export function getCompareTitle({ left, right }: TComparePair<string>): string {
  return `${toHandle(left)}${VERSUS_SEPARATOR}${toHandle(right)}`;
}

export function getCompareHeading(usernames: TComparePair<string>, year: number): string {
  return `${getCompareTitle(usernames)}${HEADING_SEPARATOR}${year}`;
}

export function getCompareDescription(
  { left, right }: TComparePair<TPersona>,
  year: number,
): string {
  return `${left.name}${VERSUS_SEPARATOR}${right.name} on Product Hunt Wrapped ${year}`;
}

export function getNotReadyMetadata(usernames: TComparePair<string>): TNotReadyMetadata {
  const title = getCompareTitle(usernames);
  const shareTitle = getBrandedTitle(title);
  return {
    title,
    robots: NOT_INDEXED_ROBOTS,
    openGraph: {
      ...SITE_OPEN_GRAPH_BASE,
      title: shareTitle,
      description: SITE_SHARE_DESCRIPTION,
      url: getComparePath(usernames.left, usernames.right),
    },
    twitter: { ...SITE_TWITTER_BASE, title: shareTitle, description: SITE_SHARE_DESCRIPTION },
  };
}

export function getPendingLine(username: string): string {
  return `${toHandle(username)} hasn't wrapped yet or hasn't made their page public.`;
}

export function getWrappedYearsLine(username: string, years: number[]): string {
  return `${toHandle(username)} wrapped ${years.join(YEAR_LIST_SEPARATOR)}.`;
}
