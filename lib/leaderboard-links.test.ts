import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  CURRENT_LEADERBOARD_PATH,
  buildLeaderboardHref,
  getLeaderboardYearPath,
} from './leaderboard-links';
import { WRAP_YEAR } from './year';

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

test('CURRENT_LEADERBOARD_PATH points at the wrap year board, not the redirecting index', () => {
  assert.equal(CURRENT_LEADERBOARD_PATH, `/leaderboard/${WRAP_YEAR}`);
});
