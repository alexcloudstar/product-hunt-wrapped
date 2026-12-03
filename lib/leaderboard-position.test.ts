import { test } from 'node:test';
import assert from 'node:assert/strict';

import { formatLeaderboardPosition } from './leaderboard-position';

test('formats the position with grouped thousands', () => {
  assert.equal(formatLeaderboardPosition({ rank: 42, total: 1300 }), '#42 of 1,300 makers');
});

test('formats a single maker', () => {
  assert.equal(formatLeaderboardPosition({ rank: 1, total: 1 }), '#1 of 1 maker');
});
