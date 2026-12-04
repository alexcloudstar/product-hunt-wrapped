import { test } from 'node:test';
import assert from 'node:assert/strict';

import { LAUNCH_GOAL_MAX, LAUNCH_GOAL_MIN, toLaunchGoals } from './launch-goal';

test('the stored goal range stays 0 to 99', () => {
  assert.equal(LAUNCH_GOAL_MIN, 0);
  assert.equal(LAUNCH_GOAL_MAX, 99);
});

test('toLaunchGoals keeps only years with a goal', () => {
  assert.deepEqual(
    toLaunchGoals([
      { year: 2026, launchGoal: 4 },
      { year: 2025, launchGoal: null },
      { year: 2024, launchGoal: 0 },
    ]),
    { 2026: 4, 2024: 0 },
  );
});
