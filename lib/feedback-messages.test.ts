import { test } from 'node:test';
import assert from 'node:assert/strict';

import { AUTH_MESSAGES, STATS_MESSAGES } from './auth-messages';
import {
  PUBLIC_SHARE_MESSAGES,
  REVEAL_MESSAGES,
  SHARE_MESSAGES,
  getRevealFailure,
} from './feedback-messages';

const EM_DASH_CODE_POINT = 0x2014;
const EM_DASH = String.fromCodePoint(EM_DASH_CODE_POINT);
const MAX_MESSAGE_LENGTH = 80;
const FAILURE_PREFIXES = ["Couldn't", 'Your session expired', 'Product Hunt is busy'];

const ALL_MESSAGES = [
  ...Object.values(SHARE_MESSAGES),
  ...Object.values(PUBLIC_SHARE_MESSAGES),
  ...Object.values(REVEAL_MESSAGES),
  ...Object.values(STATS_MESSAGES),
  ...Object.values(AUTH_MESSAGES),
];

const FAILURE_MESSAGES = [
  SHARE_MESSAGES.saveFailed,
  SHARE_MESSAGES.shareFailed,
  SHARE_MESSAGES.copyFailed,
  PUBLIC_SHARE_MESSAGES.copyFailed,
  REVEAL_MESSAGES.failed,
  REVEAL_MESSAGES.signInAgain,
];

test('messages are short and never use an em dash', () => {
  for (const message of ALL_MESSAGES) {
    assert.ok(message.length > 0);
    assert.ok(message.length <= MAX_MESSAGE_LENGTH, message);
    assert.ok(!message.includes(EM_DASH), message);
  }
});

test('failure messages say plainly what went wrong and end as a sentence', () => {
  for (const message of FAILURE_MESSAGES) {
    assert.ok(
      FAILURE_PREFIXES.some((prefix) => message.startsWith(prefix)),
      message
    );
    assert.ok(message.endsWith('.'), message);
  }
});

test('failure messages tell the user what to do next', () => {
  assert.match(SHARE_MESSAGES.saveFailed, /screenshot/);
  assert.match(SHARE_MESSAGES.copyFailed, /Select the text/);
  assert.equal(REVEAL_MESSAGES.retry, 'Try again');
  assert.equal(REVEAL_MESSAGES.signIn, 'Sign in');
});

test('an expired session asks the user to sign in instead of retrying', () => {
  assert.deepEqual(getRevealFailure('unauthenticated'), {
    message: REVEAL_MESSAGES.signInAgain,
    needsSignIn: true,
  });
});

test('a busy Product Hunt says to wait', () => {
  assert.deepEqual(getRevealFailure('rate_limited'), {
    message: AUTH_MESSAGES.rate_limited,
    needsSignIn: false,
  });
});

test('other reveal failures offer a retry', () => {
  for (const error of ['ph_error', 'db_error', 'invalid_year', 'thrown'] as const) {
    assert.deepEqual(getRevealFailure(error), {
      message: REVEAL_MESSAGES.failed,
      needsSignIn: false,
    });
  }
});
