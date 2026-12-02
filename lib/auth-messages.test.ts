import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  AUTH_MESSAGES,
  getAuthErrorMessage,
  getResultErrorMessage,
} from './auth-messages';

const DENIED_MESSAGE = 'Sign in was cancelled. Nothing was shared.';
const EXPIRED_MESSAGE = 'Sign in timed out. Try again.';
const FAILED_MESSAGE = "Couldn't sign in with Product Hunt. Try again.";
const RATE_LIMITED_MESSAGE =
  'Product Hunt is busy right now. Try again in a few minutes.';
const EM_DASH = '\u{2014}';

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
