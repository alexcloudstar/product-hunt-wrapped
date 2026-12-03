import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  getRankedRows,
  getStaleDeleteScope,
  hasPublicPageAfterSave,
  planSnapshotWrite,
  toSavedAccount,
  toSnapshotRows,
} from './snapshot';
import type { SavedSnapshot, SnapshotRow } from './snapshot';
import type { WrapProfile } from './ph-response';
import { WRAP_YEAR } from './year';
import type { Launch } from './year-stats';

const profile: WrapProfile = {
  username: 'maker',
  name: 'Maker Name',
  headline: 'Builds things',
  profileImage: 'https://example.com/avatar.png',
  createdAt: '2020-01-01T00:00:00Z',
  votedCount: 120,
  huntedCount: 7,
};

const makeLaunch = (overrides: Partial<Launch>): Launch => ({
  id: 'launch',
  name: 'Launch',
  tagline: 'Tagline',
  slug: 'launch',
  url: 'https://example.com/launch',
  featuredAt: '2026-06-10T12:00:00Z',
  scheduledAt: null,
  createdAt: '2026-06-01T00:00:00Z',
  votesCount: 10,
  commentsCount: 2,
  dailyRank: null,
  weeklyRank: null,
  monthlyRank: null,
  yearlyRank: null,
  ...overrides,
});

const launch2024 = makeLaunch({
  id: 'launch-2024',
  featuredAt: '2024-05-10T12:00:00Z',
  votesCount: 100,
  commentsCount: 20,
  dailyRank: 3,
  yearlyRank: 40,
});

const launch2026Best = makeLaunch({
  id: 'launch-2026-best',
  votesCount: 300,
  commentsCount: 30,
  dailyRank: 1,
  yearlyRank: 9,
});

const launch2026Other = makeLaunch({
  id: 'launch-2026-other',
  featuredAt: '2026-08-10T12:00:00Z',
  votesCount: 21,
  commentsCount: 15,
  dailyRank: 8,
});

const launches = [launch2024, launch2026Best, launch2026Other];

const thumbnails: Record<string, string | null> = {
  'launch-2024': 'https://example.com/2024.png',
  'launch-2026-best': 'https://example.com/2026.png',
};

const makeRow = (year: number): SnapshotRow => ({
  username: 'maker',
  year,
  name: 'Maker Name',
  headline: null,
  avatarUrl: 'https://example.com/avatar.png',
  bestLaunchThumbnailUrl: null,
  launches: 1,
  votesReceived: 1,
  comments: 1,
  numberOneCount: 0,
  bestDailyRank: null,
  bestYearlyRank: null,
});

test('toSnapshotRows gives one row per year with launches', () => {
  const rows = toSnapshotRows(profile, launches, thumbnails);
  assert.deepEqual(
    rows.map((row) => row.year).sort(),
    [2024, 2026],
  );
});

test('toSnapshotRows maps each year stats, profile fields and thumbnail', () => {
  const rows = toSnapshotRows(profile, launches, thumbnails);
  const row2026 = rows.find((row) => row.year === 2026);
  const row2024 = rows.find((row) => row.year === 2024);

  assert.deepEqual(row2026, {
    username: 'maker',
    year: 2026,
    name: 'Maker Name',
    headline: 'Builds things',
    avatarUrl: 'https://example.com/avatar.png',
    bestLaunchThumbnailUrl: 'https://example.com/2026.png',
    launches: 2,
    votesReceived: 321,
    comments: 45,
    numberOneCount: 1,
    bestDailyRank: 1,
    bestYearlyRank: 9,
  });
  assert.deepEqual(row2024, {
    username: 'maker',
    year: 2024,
    name: 'Maker Name',
    headline: 'Builds things',
    avatarUrl: 'https://example.com/avatar.png',
    bestLaunchThumbnailUrl: 'https://example.com/2024.png',
    launches: 1,
    votesReceived: 100,
    comments: 20,
    numberOneCount: 0,
    bestDailyRank: 3,
    bestYearlyRank: 40,
  });
});

test('toSnapshotRows uses a null thumbnail when the best launch is not in the map', () => {
  const rows = toSnapshotRows(profile, launches, {});
  for (const row of rows) {
    assert.equal(row.bestLaunchThumbnailUrl, null);
  }
});

test('toSnapshotRows keeps a null headline and null ranks', () => {
  const unrankedLaunch = makeLaunch({ id: 'unranked' });
  const [row] = toSnapshotRows({ ...profile, headline: null }, [unrankedLaunch], {});
  assert.equal(row.headline, null);
  assert.equal(row.bestDailyRank, null);
  assert.equal(row.bestYearlyRank, null);
});

test('toSnapshotRows has no all-time counts, persona or token keys', () => {
  const [row] = toSnapshotRows(profile, launches, thumbnails);
  const keys = Object.keys(row);
  for (const forbidden of ['votedCount', 'huntedCount', 'persona', 'token']) {
    assert.equal(keys.includes(forbidden), false, forbidden);
  }
});

test('toSnapshotRows gives no rows without launches', () => {
  assert.deepEqual(toSnapshotRows(profile, [], thumbnails), []);
});

test('toSnapshotRows ignores launches after the current wrap year', () => {
  const futureLaunch = makeLaunch({
    id: 'launch-future',
    featuredAt: `${WRAP_YEAR + 1}-02-10T12:00:00Z`,
    createdAt: `${WRAP_YEAR + 1}-02-01T00:00:00Z`,
  });
  const rows = toSnapshotRows(profile, [...launches, futureLaunch], thumbnails);
  assert.deepEqual(
    rows.map((row) => row.year),
    [2026, 2024],
  );
});

test('planSnapshotWrite is null when launches are truncated', () => {
  assert.equal(
    planSnapshotWrite({
      isTruncated: true,
      optedOut: false,
      isThumbnailFetchOk: true,
      rows: [makeRow(2026)],
    }),
    null,
  );
});

test('planSnapshotWrite is null when the maker opted out', () => {
  assert.equal(
    planSnapshotWrite({
      isTruncated: false,
      optedOut: true,
      isThumbnailFetchOk: true,
      rows: [makeRow(2026)],
    }),
    null,
  );
});

test('planSnapshotWrite keeps the rows and lists their years as the stale cutoff', () => {
  const rows = [makeRow(2026), makeRow(2024)];
  assert.deepEqual(
    planSnapshotWrite({ isTruncated: false, optedOut: false, isThumbnailFetchOk: true, rows }),
    {
      rows,
      staleYearsCutoff: [2026, 2024],
      shouldUpdateThumbnails: true,
    },
  );
});

test('planSnapshotWrite with zero rows marks every saved row stale', () => {
  assert.deepEqual(
    planSnapshotWrite({
      isTruncated: false,
      optedOut: false,
      isThumbnailFetchOk: true,
      rows: [],
    }),
    {
      rows: [],
      staleYearsCutoff: [],
      shouldUpdateThumbnails: true,
    },
  );
});

test('planSnapshotWrite keeps saved thumbnails when the thumbnail fetch failed', () => {
  const rows = [makeRow(2026)];
  const plan = planSnapshotWrite({
    isTruncated: false,
    optedOut: false,
    isThumbnailFetchOk: false,
    rows,
  });
  assert.equal(plan?.shouldUpdateThumbnails, false);
  assert.deepEqual(plan?.rows, rows);
});

test('hasPublicPageAfterSave is true when rows were written', () => {
  assert.equal(
    hasPublicPageAfterSave({
      hasOptedOut: false,
      hasConsent: true,
      writtenRows: [makeRow(2026)],
      hasExistingRows: false,
    }),
    true,
  );
});

test('hasPublicPageAfterSave is false when the write had zero rows', () => {
  assert.equal(
    hasPublicPageAfterSave({
      hasOptedOut: false,
      hasConsent: true,
      writtenRows: [],
      hasExistingRows: true,
    }),
    false,
  );
});

test('hasPublicPageAfterSave keeps a live page when a truncated wrap skipped the write', () => {
  assert.equal(
    hasPublicPageAfterSave({
      hasOptedOut: false,
      hasConsent: true,
      writtenRows: null,
      hasExistingRows: true,
    }),
    true,
  );
});

test('hasPublicPageAfterSave is false when a truncated wrap has no saved rows', () => {
  assert.equal(
    hasPublicPageAfterSave({
      hasOptedOut: false,
      hasConsent: true,
      writtenRows: null,
      hasExistingRows: false,
    }),
    false,
  );
});

test('hasPublicPageAfterSave is false when the maker opted out', () => {
  assert.equal(
    hasPublicPageAfterSave({
      hasOptedOut: true,
      hasConsent: true,
      writtenRows: null,
      hasExistingRows: true,
    }),
    false,
  );
});

test('hasPublicPageAfterSave is false without consent', () => {
  assert.equal(
    hasPublicPageAfterSave({
      hasOptedOut: false,
      hasConsent: false,
      writtenRows: [makeRow(2026)],
      hasExistingRows: true,
    }),
    false,
  );
});

test('getStaleDeleteScope deletes every row when the cutoff is empty', () => {
  assert.deepEqual(getStaleDeleteScope([]), { kind: 'all' });
});

test('getStaleDeleteScope deletes only years outside a non-empty cutoff', () => {
  assert.deepEqual(getStaleDeleteScope([2026, 2024]), {
    kind: 'years_not_in',
    years: [2026, 2024],
  });
});

const consentingMaker = { hasOptedOut: false };
const optedOutMaker = { hasOptedOut: true };
const revealedAt = new Date('2026-12-01T00:00:00Z');
const savedSnapshots: SavedSnapshot[] = [
  { year: 2026, revealedAt, launchGoal: 3 },
  { year: 2024, revealedAt: null, launchGoal: null },
];

test('toSavedAccount gives a public page, the revealed years and the goals after a write', () => {
  assert.deepEqual(
    toSavedAccount({
      maker: consentingMaker,
      writtenRows: [makeRow(2026), makeRow(2024)],
      savedSnapshots,
    }),
    { hasOptedOut: false, hasPublicPage: true, revealedYears: [2026], launchGoals: { 2026: 3 } },
  );
});

test('toSavedAccount reports an opt-out seen inside the save with no page and no years', () => {
  assert.deepEqual(
    toSavedAccount({
      maker: optedOutMaker,
      writtenRows: [makeRow(2026)],
      savedSnapshots: [],
    }),
    { hasOptedOut: true, hasPublicPage: false, revealedYears: [], launchGoals: {} },
  );
});

test('toSavedAccount hides revealed years and goals of an opted-out maker even when rows remain', () => {
  assert.deepEqual(
    toSavedAccount({ maker: optedOutMaker, writtenRows: null, savedSnapshots }),
    { hasOptedOut: true, hasPublicPage: false, revealedYears: [], launchGoals: {} },
  );
});

test('toSavedAccount keeps the page, revealed years and goals when a truncated wrap skipped the write', () => {
  assert.deepEqual(
    toSavedAccount({ maker: consentingMaker, writtenRows: null, savedSnapshots }),
    { hasOptedOut: false, hasPublicPage: true, revealedYears: [2026], launchGoals: { 2026: 3 } },
  );
});

test('toSavedAccount has no page after a write with zero rows', () => {
  assert.deepEqual(
    toSavedAccount({ maker: consentingMaker, writtenRows: [], savedSnapshots: [] }),
    { hasOptedOut: false, hasPublicPage: false, revealedYears: [], launchGoals: {} },
  );
});

test('toSavedAccount has no page without a consent row', () => {
  assert.deepEqual(
    toSavedAccount({
      maker: undefined,
      writtenRows: [makeRow(2026)],
      savedSnapshots: [{ year: 2026, revealedAt, launchGoal: null }],
    }),
    { hasOptedOut: false, hasPublicPage: false, revealedYears: [2026], launchGoals: {} },
  );
});

test('getRankedRows ranks the rows written in this save', () => {
  const rows = [makeRow(2026), makeRow(2025)];
  assert.deepEqual(getRankedRows({ hasOptedOut: false }, rows), rows);
});

test('getRankedRows ranks nothing for an opted-out maker even after a write', () => {
  assert.deepEqual(getRankedRows({ hasOptedOut: true }, [makeRow(2026)]), []);
});

test('getRankedRows ranks nothing when the write was skipped', () => {
  assert.deepEqual(getRankedRows({ hasOptedOut: false }, null), []);
});
