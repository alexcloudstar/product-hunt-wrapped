import { test } from 'node:test';
import assert from 'node:assert/strict';

import { summarizeYearStats } from './year-summary';
import type { TYearStats } from './year-stats';

const baseStats: TYearStats = {
  year: 2025,
  launches: [],
  launchCount: 3,
  upvotesReceived: 420,
  comments: 57,
  numberOneCount: 1,
  bestDailyRank: 1,
  bestYearlyRank: 88,
  bestLaunch: null,
};

test('summarizeYearStats maps every field and passes the thumbnail through', () => {
  const summary = summarizeYearStats(baseStats, 'https://example.com/logo.png');
  assert.deepEqual(summary, {
    year: 2025,
    launches: 3,
    upvotes: 420,
    comments: 57,
    numberOneCount: 1,
    bestDailyRank: 1,
    bestYearlyRank: 88,
    bestLaunchThumbnailUrl: 'https://example.com/logo.png',
  });
});

test('summarizeYearStats keeps a null thumbnail and null ranks null', () => {
  const summary = summarizeYearStats(
    { ...baseStats, bestDailyRank: null, bestYearlyRank: null },
    null,
  );
  assert.equal(summary.bestLaunchThumbnailUrl, null);
  assert.equal(summary.bestDailyRank, null);
  assert.equal(summary.bestYearlyRank, null);
});
