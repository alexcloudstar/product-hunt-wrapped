import { test } from 'node:test';
import assert from 'node:assert/strict';

import { GOAL_RECAP_MESSAGES, getGoalRecap, getPreviousYearGoal, hasGoalRecap } from './goal-recap';

const EM_DASH_CODE_POINT = 0x2014;
const EM_DASH = String.fromCodePoint(EM_DASH_CODE_POINT);
const MAX_RECAP_MESSAGE_LENGTH = 60;
const STORY_YEAR = 2027;

test('getPreviousYearGoal reads the goal set in the year before the story', () => {
  assert.equal(getPreviousYearGoal({ 2026: 3 }, STORY_YEAR), 3);
  assert.equal(getPreviousYearGoal({ 2026: 0 }, STORY_YEAR), 0);
});

test('getPreviousYearGoal is null without a goal for the year before', () => {
  assert.equal(getPreviousYearGoal({}, STORY_YEAR), null);
  assert.equal(getPreviousYearGoal({ 2027: 3 }, STORY_YEAR), null);
});

test('hasGoalRecap follows the previous year goal, including a goal of zero', () => {
  assert.equal(hasGoalRecap({ 2026: 0 }, STORY_YEAR), true);
  assert.equal(hasGoalRecap({ 2025: 4 }, STORY_YEAR), false);
});

test('getGoalRecap is null without a goal', () => {
  assert.equal(getGoalRecap({ goal: null, actual: 2, year: STORY_YEAR }), null);
});

test('getGoalRecap says the maker missed it when they launched less', () => {
  assert.deepEqual(getGoalRecap({ goal: 3, actual: 2, year: STORY_YEAR }), {
    variant: 'missed',
    label: 'Your 2027 goal',
    headline: 'You said 3. You did 2.',
    message: GOAL_RECAP_MESSAGES.missed,
  });
});

test('getGoalRecap says the maker hit it when the numbers match', () => {
  const recap = getGoalRecap({ goal: 3, actual: 3, year: STORY_YEAR });
  assert.equal(recap?.variant, 'hit');
  assert.equal(recap?.headline, 'You said 3. You did 3.');
  assert.equal(recap?.message, GOAL_RECAP_MESSAGES.hit);
});

test('getGoalRecap says the maker beat it when they launched more', () => {
  const recap = getGoalRecap({ goal: 0, actual: 4, year: STORY_YEAR });
  assert.equal(recap?.variant, 'beat');
  assert.equal(recap?.headline, 'You said 0. You did 4.');
  assert.equal(recap?.message, GOAL_RECAP_MESSAGES.beat);
});

test('goal recap copy is short and has no em dashes', () => {
  Object.values(GOAL_RECAP_MESSAGES).forEach((message) => {
    assert.ok(!message.includes(EM_DASH), message);
    assert.ok(message.length <= MAX_RECAP_MESSAGE_LENGTH, message);
  });
});
