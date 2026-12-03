import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  AUTH_MESSAGES,
  STATS_MESSAGES,
  getAuthErrorMessage,
  getRemoveStatsErrorMessage,
  getResultErrorMessage,
  getStatsDisclosure,
} from './auth-messages';

const DENIED_MESSAGE = 'Sign in was cancelled. Nothing was shared.';
const EXPIRED_MESSAGE = 'Sign in timed out. Try again.';
const FAILED_MESSAGE = "Couldn't sign in with Product Hunt. Try again.";
const RATE_LIMITED_MESSAGE =
  'Product Hunt is busy right now. Try again in a few minutes.';
const REMOVE_MESSAGE = 'Remove my stats';
const REMOVED_MESSAGE = 'Stats removed';
const REMOVE_FAILED_MESSAGE = "Couldn't remove your stats. Try again.";
const REMOVE_SIGN_IN_AGAIN_MESSAGE =
  'Your session expired. Sign in again to remove your stats.';
const DISCLOSURE_MESSAGE =
  'Your launch stats appear on your public page and the leaderboard. Remove them anytime.';
const EM_DASH = '\u{2014}';

describe('STATS_MESSAGES', () => {
  it('holds the exact copy', () => {
    assert.deepEqual(STATS_MESSAGES, {
      removed: REMOVED_MESSAGE,
      remove: REMOVE_MESSAGE,
      failed: REMOVE_FAILED_MESSAGE,
      signInAgain: REMOVE_SIGN_IN_AGAIN_MESSAGE,
    });
  });

  it('contains no em dash', () => {
    for (const message of Object.values(STATS_MESSAGES)) {
      assert.equal(message.includes(EM_DASH), false);
    }
  });
});

describe('getStatsDisclosure', () => {
  it('returns the exact year-free trust line', () => {
    assert.equal(getStatsDisclosure(), DISCLOSURE_MESSAGE);
  });

  it('contains no em dash', () => {
    assert.equal(getStatsDisclosure().includes(EM_DASH), false);
  });
});

describe('AUTH_MESSAGES', () => {
  it('holds the exact copy for every key', () => {
    assert.deepEqual(AUTH_MESSAGES, {
      denied: DENIED_MESSAGE,
      expired: EXPIRED_MESSAGE,
      failed: FAILED_MESSAGE,
      rate_limited: RATE_LIMITED_MESSAGE,
    });
  });

  it('contains no em dash', () => {
    for (const message of Object.values(AUTH_MESSAGES)) {
      assert.equal(message.includes(EM_DASH), false);
    }
  });
});

describe('getAuthErrorMessage', () => {
  it('maps denied', () => {
    assert.equal(getAuthErrorMessage('denied'), DENIED_MESSAGE);
  });

  it('maps expired', () => {
    assert.equal(getAuthErrorMessage('expired'), EXPIRED_MESSAGE);
  });

  it('maps failed', () => {
    assert.equal(getAuthErrorMessage('failed'), FAILED_MESSAGE);
  });
});

describe('getResultErrorMessage', () => {
  it('maps unauthenticated to the expired copy', () => {
    assert.equal(getResultErrorMessage('unauthenticated'), EXPIRED_MESSAGE);
  });

  it('maps rate_limited to the rate limited copy', () => {
    assert.equal(getResultErrorMessage('rate_limited'), RATE_LIMITED_MESSAGE);
  });

  it('maps ph_error to the failed copy', () => {
    assert.equal(getResultErrorMessage('ph_error'), FAILED_MESSAGE);
  });
});

describe('getRemoveStatsErrorMessage', () => {
  it('maps db_error to the remove failed copy', () => {
    assert.equal(getRemoveStatsErrorMessage('db_error'), REMOVE_FAILED_MESSAGE);
  });

  it('maps ph_error to the remove failed copy', () => {
    assert.equal(getRemoveStatsErrorMessage('ph_error'), REMOVE_FAILED_MESSAGE);
  });

  it('maps rate_limited to the rate limited copy', () => {
    assert.equal(getRemoveStatsErrorMessage('rate_limited'), RATE_LIMITED_MESSAGE);
  });

  it('maps unauthenticated to the sign in again copy', () => {
    assert.equal(
      getRemoveStatsErrorMessage('unauthenticated'),
      REMOVE_SIGN_IN_AGAIN_MESSAGE
    );
  });
});
