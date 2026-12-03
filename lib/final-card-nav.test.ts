import { test } from 'node:test';
import assert from 'node:assert/strict';

import { getFinalCardNav } from './final-card-nav';
import { getLeaderboardYearPath } from './leaderboard-links';

test('the profile button is labelled "My profile"', () => {
  assert.equal(getFinalCardNav(2026).profileLabel, 'My profile');
});

test('the leaderboard button names the wrapped year', () => {
  assert.equal(getFinalCardNav(2026).leaderboardLabel, '2026 leaderboard');
  assert.equal(getFinalCardNav(2024).leaderboardLabel, '2024 leaderboard');
});

test('the leaderboard link opens that year with the default sort and no persona filter', () => {
  assert.equal(getFinalCardNav(2026).leaderboardHref, '/leaderboard/2026');
  assert.equal(getFinalCardNav(2025).leaderboardHref, getLeaderboardYearPath(2025));
});

test('the leaderboard link carries no query string', () => {
  assert.ok(!getFinalCardNav(2026).leaderboardHref.includes('?'));
});
