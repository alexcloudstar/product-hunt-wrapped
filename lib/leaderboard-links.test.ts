import { test } from 'node:test';
import assert from 'node:assert/strict';

import { buildLeaderboardHref, getLeaderboardYearPath } from './leaderboard-links';

test('buildLeaderboardHref omits default filters', () => {
  assert.equal(buildLeaderboardHref(2026, { sort: 'votes', persona: null }), '/leaderboard/2026');
  assert.equal(
    buildLeaderboardHref(2025, { sort: 'rank', persona: 'LEGEND' }),
    '/leaderboard/2025?sort=rank&persona=LEGEND',
  );
  assert.equal(
    buildLeaderboardHref(2025, { sort: 'votes', persona: 'CHAMPION' }),
    '/leaderboard/2025?persona=CHAMPION',
  );
});

test('getLeaderboardYearPath links a year with the default filters', () => {
  assert.equal(getLeaderboardYearPath(2025), '/leaderboard/2025');
});
