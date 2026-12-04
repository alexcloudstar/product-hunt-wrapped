import { test } from 'node:test';
import assert from 'node:assert/strict';

import { planSnapshotWrite } from './snapshot';
import type { TSnapshotRow } from './snapshot';

const completeResponse = { launchCount: 3, reportedLaunchCount: 3 };

const makeRow = (year: number): TSnapshotRow => ({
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

test('planSnapshotWrite is null when launches are truncated', () => {
  assert.equal(
    planSnapshotWrite({
      isTruncated: true,
      hasOptedOut: false,
      isThumbnailFetchOk: true,
      rows: [makeRow(2026)],
      ...completeResponse,
    }),
    null,
  );
});

test('planSnapshotWrite is null when the maker opted out', () => {
  assert.equal(
    planSnapshotWrite({
      isTruncated: false,
      hasOptedOut: true,
      isThumbnailFetchOk: true,
      rows: [makeRow(2026)],
      ...completeResponse,
    }),
    null,
  );
});

test('planSnapshotWrite keeps the rows and scopes the stale delete to unwritten years', () => {
  const rows = [makeRow(2026), makeRow(2024)];
  assert.deepEqual(
    planSnapshotWrite({
      isTruncated: false,
      hasOptedOut: false,
      isThumbnailFetchOk: true,
      rows,
      ...completeResponse,
    }),
    {
      rows,
      staleDeleteScope: { kind: 'unclaimed_years_not_in', years: [2026, 2024] },
      shouldUpdateThumbnails: true,
    },
  );
});

test('planSnapshotWrite with zero rows deletes nothing', () => {
  assert.deepEqual(
    planSnapshotWrite({
      isTruncated: false,
      hasOptedOut: false,
      isThumbnailFetchOk: true,
      rows: [],
      launchCount: 0,
      reportedLaunchCount: 0,
    }),
    { rows: [], staleDeleteScope: { kind: 'none' }, shouldUpdateThumbnails: true },
  );
});

test('planSnapshotWrite deletes nothing when PH sent fewer launches than it reported', () => {
  const plan = planSnapshotWrite({
    isTruncated: false,
    hasOptedOut: false,
    isThumbnailFetchOk: true,
    rows: [makeRow(2026)],
    launchCount: 1,
    reportedLaunchCount: 4,
  });
  assert.deepEqual(plan?.staleDeleteScope, { kind: 'none' });
});

test('planSnapshotWrite keeps saved thumbnails when the thumbnail fetch failed', () => {
  const rows = [makeRow(2026)];
  const plan = planSnapshotWrite({
    isTruncated: false,
    hasOptedOut: false,
    isThumbnailFetchOk: false,
    rows,
    ...completeResponse,
  });
  assert.equal(plan?.shouldUpdateThumbnails, false);
  assert.deepEqual(plan?.rows, rows);
});
