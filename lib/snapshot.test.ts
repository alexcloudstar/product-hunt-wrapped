import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shouldWriteSnapshot, toSnapshotRow } from './snapshot';
import type { WrapProfile } from './ph-response';
import type { YearStats } from './year-stats';

const profile: WrapProfile = {
  username: 'maker',
  name: 'Maker Name',
  profileImage: 'https://example.com/avatar.png',
  createdAt: '2020-01-01T00:00:00Z',
  votedCount: 120,
  huntedCount: 7,
};

const stats: YearStats = {
  year: 2026,
  launches: [],
  launchCount: 4,
  upvotesReceived: 321,
  comments: 45,
  numberOneCount: 2,
  bestDailyRank: 1,
  bestYearlyRank: 9,
  bestLaunch: null,
};

const writableInput = { isTruncated: false, launchCount: 1, optedOut: false };

test('toSnapshotRow maps every stat field', () => {
  assert.deepEqual(toSnapshotRow(profile, stats), {
    username: 'maker',
    year: 2026,
    avatarUrl: 'https://example.com/avatar.png',
    launches: 4,
    votesReceived: 321,
    comments: 45,
    numberOneCount: 2,
    bestDailyRank: 1,
    bestYearlyRank: 9,
  });
});

test('toSnapshotRow keeps null ranks', () => {
  const row = toSnapshotRow(profile, { ...stats, bestDailyRank: null, bestYearlyRank: null });
  assert.equal(row.bestDailyRank, null);
  assert.equal(row.bestYearlyRank, null);
});

test('toSnapshotRow has no all-time counts, persona or token keys', () => {
  const keys = Object.keys(toSnapshotRow(profile, stats));
  for (const forbidden of ['votedCount', 'huntedCount', 'persona', 'token', 'name']) {
    assert.equal(keys.includes(forbidden), false, forbidden);
  }
});

test('shouldWriteSnapshot is true for a complete, opted-in year with launches', () => {
  assert.equal(shouldWriteSnapshot(writableInput), true);
});

test('shouldWriteSnapshot is false when launches are truncated', () => {
  assert.equal(shouldWriteSnapshot({ ...writableInput, isTruncated: true }), false);
});

test('shouldWriteSnapshot is false with no launches in the year', () => {
  assert.equal(shouldWriteSnapshot({ ...writableInput, launchCount: 0 }), false);
});

test('shouldWriteSnapshot is false when the maker opted out', () => {
  assert.equal(shouldWriteSnapshot({ ...writableInput, optedOut: true }), false);
});
