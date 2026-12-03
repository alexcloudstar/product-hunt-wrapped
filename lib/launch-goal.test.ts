import { test } from 'node:test';
import assert from 'node:assert/strict';

import { AUTH_MESSAGES } from './auth-messages';
import {
  LAUNCH_GOAL_MAX,
  LAUNCH_GOAL_MESSAGES,
  LAUNCH_GOAL_MIN,
  canSetLaunchGoal,
  classifyGoalWrite,
  getLaunchGoalFailure,
  getLaunchGoalPrompt,
  getLaunchGoalYear,
  getSavedGoalLabel,
  parseLaunchGoal,
  parseLaunchGoalInput,
  toLaunchGoals,
  withLaunchGoal,
  type SaveLaunchGoalError,
} from './launch-goal';

const EM_DASH_CODE_POINT = 0x2014;
const EM_DASH = String.fromCodePoint(EM_DASH_CODE_POINT);
const MAX_MESSAGE_LENGTH = 80;
const CURRENT_YEAR = 2026;
const PAST_YEAR = 2025;

const ALL_ERRORS: SaveLaunchGoalError[] = [
  'unauthenticated',
  'rate_limited',
  'ph_error',
  'invalid_goal',
  'no_snapshot',
  'stats_removed',
  'db_error',
  'thrown',
];

test('parseLaunchGoal accepts whole numbers from the minimum to the maximum', () => {
  assert.equal(parseLaunchGoal(LAUNCH_GOAL_MIN), 0);
  assert.equal(parseLaunchGoal(3), 3);
  assert.equal(parseLaunchGoal(LAUNCH_GOAL_MAX), 99);
});

test('parseLaunchGoal rejects values outside the range', () => {
  assert.equal(parseLaunchGoal(-1), null);
  assert.equal(parseLaunchGoal(100), null);
});

test('parseLaunchGoal rejects fractions, non-finite numbers and non-numbers', () => {
  assert.equal(parseLaunchGoal(2.5), null);
  assert.equal(parseLaunchGoal(Number.NaN), null);
  assert.equal(parseLaunchGoal(Number.POSITIVE_INFINITY), null);
  assert.equal(parseLaunchGoal('3'), null);
  assert.equal(parseLaunchGoal(null), null);
  assert.equal(parseLaunchGoal(undefined), null);
  assert.equal(parseLaunchGoal({ goal: 3 }), null);
});

test('parseLaunchGoalInput reads digits typed into the field', () => {
  assert.equal(parseLaunchGoalInput('3'), 3);
  assert.equal(parseLaunchGoalInput(' 12 '), 12);
  assert.equal(parseLaunchGoalInput('0'), 0);
  assert.equal(parseLaunchGoalInput('99'), 99);
});

test('parseLaunchGoalInput rejects empty, signed, decimal and out of range text', () => {
  assert.equal(parseLaunchGoalInput(''), null);
  assert.equal(parseLaunchGoalInput('-1'), null);
  assert.equal(parseLaunchGoalInput('2.5'), null);
  assert.equal(parseLaunchGoalInput('1e1'), null);
  assert.equal(parseLaunchGoalInput('100'), null);
  assert.equal(parseLaunchGoalInput('abc'), null);
});

test('getLaunchGoalYear targets the year after the wrap', () => {
  assert.equal(getLaunchGoalYear(CURRENT_YEAR), 2027);
});

test('getLaunchGoalPrompt asks about the target year', () => {
  assert.equal(getLaunchGoalPrompt(2027), 'How many launches in 2027?');
});

test('getSavedGoalLabel shows the saved value for the target year', () => {
  assert.equal(getSavedGoalLabel(2027, 3), 'Your 2027 goal: 3 launches');
  assert.equal(getSavedGoalLabel(2027, 1), 'Your 2027 goal: 1 launch');
});

test('canSetLaunchGoal allows the current year with launches and stats kept', () => {
  assert.equal(
    canSetLaunchGoal({ year: CURRENT_YEAR, currentYear: CURRENT_YEAR, isStatsRemoved: false, launchCount: 2 }),
    true,
  );
});

test('canSetLaunchGoal blocks past years, removed stats and years with no saved row', () => {
  assert.equal(
    canSetLaunchGoal({ year: PAST_YEAR, currentYear: CURRENT_YEAR, isStatsRemoved: false, launchCount: 2 }),
    false,
  );
  assert.equal(
    canSetLaunchGoal({ year: CURRENT_YEAR, currentYear: CURRENT_YEAR, isStatsRemoved: true, launchCount: 2 }),
    false,
  );
  assert.equal(
    canSetLaunchGoal({ year: CURRENT_YEAR, currentYear: CURRENT_YEAR, isStatsRemoved: false, launchCount: 0 }),
    false,
  );
});

test('classifyGoalWrite reports a save when a row was updated', () => {
  assert.equal(classifyGoalWrite({ isOptedOut: false, updatedCount: 1 }), 'saved');
});

test('classifyGoalWrite reports removed stats before a missing row', () => {
  assert.equal(classifyGoalWrite({ isOptedOut: true, updatedCount: 0 }), 'stats_removed');
  assert.equal(classifyGoalWrite({ isOptedOut: false, updatedCount: 0 }), 'no_snapshot');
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

test('withLaunchGoal sets one year and leaves the rest', () => {
  const goals = { 2025: 2 };
  assert.deepEqual(withLaunchGoal(goals, 2026, 5), { 2025: 2, 2026: 5 });
  assert.deepEqual(goals, { 2025: 2 });
});

test('getLaunchGoalFailure asks to sign in only for an expired session', () => {
  assert.deepEqual(getLaunchGoalFailure('unauthenticated'), {
    message: LAUNCH_GOAL_MESSAGES.signInAgain,
    needsSignIn: true,
  });
  ALL_ERRORS.filter((error) => error !== 'unauthenticated').forEach((error) => {
    assert.equal(getLaunchGoalFailure(error).needsSignIn, false);
  });
});

test('getLaunchGoalFailure maps each error to its message', () => {
  assert.equal(getLaunchGoalFailure('rate_limited').message, AUTH_MESSAGES.rate_limited);
  assert.equal(getLaunchGoalFailure('invalid_goal').message, LAUNCH_GOAL_MESSAGES.invalid);
  assert.equal(getLaunchGoalFailure('no_snapshot').message, LAUNCH_GOAL_MESSAGES.noSnapshot);
  assert.equal(getLaunchGoalFailure('stats_removed').message, LAUNCH_GOAL_MESSAGES.statsRemoved);
  assert.equal(getLaunchGoalFailure('db_error').message, LAUNCH_GOAL_MESSAGES.failed);
  assert.equal(getLaunchGoalFailure('ph_error').message, LAUNCH_GOAL_MESSAGES.failed);
  assert.equal(getLaunchGoalFailure('thrown').message, LAUNCH_GOAL_MESSAGES.failed);
});

test('launch goal copy is short and has no em dashes', () => {
  const messages = [
    ...Object.values(LAUNCH_GOAL_MESSAGES),
    getLaunchGoalPrompt(2027),
    getSavedGoalLabel(2027, LAUNCH_GOAL_MAX),
  ];
  messages.forEach((message) => {
    assert.ok(!message.includes(EM_DASH), message);
    assert.ok(message.length <= MAX_MESSAGE_LENGTH, message);
  });
});

test('the saved confirmation matches the agreed copy', () => {
  assert.equal(LAUNCH_GOAL_MESSAGES.saved, 'Saved. See you next December.');
});
