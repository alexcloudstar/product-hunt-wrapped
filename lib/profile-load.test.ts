import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AUTH_MESSAGES } from './auth-messages';
import type { WrapAccount, WrapData } from './ph-response';
import {
  STORY_INTRO_MIN_MS,
  getProfileLoadError,
  getStoryIntroDelayMs,
  getStoryIntroText,
  planLoadResult,
  shouldStartStory,
} from './profile-load';
import { PROFILE_STEP, SIGN_IN_STEP } from './story-state';

const STARTED_AT_MS = 10_000;
const PARTIAL_ELAPSED_MS = 800;
const PARTIAL_REMAINING_MS = 700;
const LONG_ELAPSED_MS = 3000;
const INTRO_YEAR = 2026;
const FAILURE_MESSAGE = 'Product Hunt is busy right now. Try again in a few minutes.';
const EXPIRED_MESSAGE = 'Sign in timed out. Try again.';

const wrapData: WrapData = {
  profile: {
    username: 'maker',
    name: 'Maker',
    headline: null,
    profileImage: 'https://ph-avatars.imgix.net/1/original.png',
    createdAt: '2020-01-01T00:00:00Z',
    votedCount: 0,
    huntedCount: 0,
  },
  launches: [],
  isTruncated: false,
};

const account: WrapAccount = {
  hasOptedOut: false,
  hasPublicPage: false,
  revealedYears: [],
  launchGoals: {},
  thumbnails: {},
  leaderboardPositions: {},
  personaRarity: {},
};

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

test('planLoadResult sends an unauthenticated maker to sign in with the expired copy', () => {
  assert.deepEqual(planLoadResult({ ok: false, error: 'unauthenticated' }), {
    status: 'sign_in',
    step: SIGN_IN_STEP,
    message: EXPIRED_MESSAGE,
  });
});

test('planLoadResult fails the load on the profile with the rate limit copy', () => {
  assert.deepEqual(planLoadResult({ ok: false, error: 'rate_limited' }), {
    status: 'failed',
    step: PROFILE_STEP,
    message: FAILURE_MESSAGE,
  });
});

test('planLoadResult fails the load with the generic copy when the call threw', () => {
  assert.deepEqual(planLoadResult(null), {
    status: 'failed',
    step: PROFILE_STEP,
    message: AUTH_MESSAGES.failed,
  });
});

test('planLoadResult is ready with the data and account on success', () => {
  assert.deepEqual(planLoadResult({ ok: true, data: wrapData, account }), {
    status: 'ready',
    data: wrapData,
    account,
  });
});
