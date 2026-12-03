import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  STORY_INTRO_MIN_MS,
  getProfileLoadError,
  getStoryIntroDelayMs,
  getStoryIntroText,
  shouldStartStory,
} from './profile-load';

const STARTED_AT_MS = 10_000;
const PARTIAL_ELAPSED_MS = 800;
const PARTIAL_REMAINING_MS = 700;
const LONG_ELAPSED_MS = 3000;
const INTRO_YEAR = 2026;
const FAILURE_MESSAGE = 'Product Hunt is busy right now. Try again in a few minutes.';

test('STORY_INTRO_MIN_MS is 1500', () => {
  assert.equal(STORY_INTRO_MIN_MS, 1500);
});

test('getStoryIntroDelayMs returns the full minimum at the start', () => {
  assert.equal(getStoryIntroDelayMs(STARTED_AT_MS, STARTED_AT_MS), 1500);
});

test('getStoryIntroDelayMs returns the remaining time mid-intro', () => {
  assert.equal(
    getStoryIntroDelayMs(STARTED_AT_MS, STARTED_AT_MS + PARTIAL_ELAPSED_MS),
    PARTIAL_REMAINING_MS
  );
});

test('getStoryIntroDelayMs returns 0 once the minimum has passed', () => {
  assert.equal(
    getStoryIntroDelayMs(STARTED_AT_MS, STARTED_AT_MS + STORY_INTRO_MIN_MS),
    0
  );
});

test('getStoryIntroDelayMs never goes negative', () => {
  assert.equal(
    getStoryIntroDelayMs(STARTED_AT_MS, STARTED_AT_MS + LONG_ELAPSED_MS),
    0
  );
});

test('shouldStartStory needs both the intro elapsed and the data ready', () => {
  assert.equal(shouldStartStory({ isIntroElapsed: true, isDataReady: true }), true);
  assert.equal(shouldStartStory({ isIntroElapsed: true, isDataReady: false }), false);
  assert.equal(shouldStartStory({ isIntroElapsed: false, isDataReady: true }), false);
  assert.equal(shouldStartStory({ isIntroElapsed: false, isDataReady: false }), false);
});

test('getStoryIntroText names the year being fetched', () => {
  assert.equal(getStoryIntroText(INTRO_YEAR), 'Fetching your 2026...');
});

test('getProfileLoadError returns the message only for a failed load', () => {
  assert.equal(
    getProfileLoadError({ status: 'failed', message: FAILURE_MESSAGE }),
    FAILURE_MESSAGE
  );
  assert.equal(getProfileLoadError({ status: 'loading' }), null);
  assert.equal(getProfileLoadError({ status: 'ready' }), null);
});
