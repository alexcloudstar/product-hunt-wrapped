import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  getSuggestionNotice,
  getVoteNotice,
  SUGGESTION_ACCEPTED_NOTICE,
} from './roadmap-messages';
import type { SuggestionFailureReason, VoteFailureReason } from './roadmap-guard';

const EM_DASH = String.fromCodePoint(0x2014);
const SUGGESTION_REASONS: SuggestionFailureReason[] = [
  'too_short',
  'too_long',
  'rate_limited',
  'server_error',
];
const VOTE_REASONS: VoteFailureReason[] = [
  'invalid_suggestion',
  'already_voted',
  'rate_limited',
  'server_error',
];

describe('getSuggestionNotice', () => {
  it('explains each failure in plain words', () => {
    assert.match(getSuggestionNotice('too_short').message, /at least 3 characters/);
    assert.match(getSuggestionNotice('too_long').message, /at most 255 characters/);
    assert.match(getSuggestionNotice('rate_limited').message, /3 ideas/);
    assert.match(getSuggestionNotice('server_error').message, /Try again/);
  });

  it('marks failures as errors', () => {
    for (const reason of SUGGESTION_REASONS) {
      assert.equal(getSuggestionNotice(reason).tone, 'error');
    }
  });

  it('has a success notice', () => {
    assert.equal(SUGGESTION_ACCEPTED_NOTICE.tone, 'success');
  });
});

describe('getVoteNotice', () => {
  it('explains each failure in plain words', () => {
    assert.match(getVoteNotice('already_voted').message, /already voted/);
    assert.match(getVoteNotice('rate_limited').message, /30 votes/);
    assert.match(getVoteNotice('invalid_suggestion').message, /Refresh/);
    assert.match(getVoteNotice('server_error').message, /Try again/);
  });
});

describe('notice copy', () => {
  it('has a terminal style label and avoids em dashes', () => {
    const notices = [
      SUGGESTION_ACCEPTED_NOTICE,
      ...SUGGESTION_REASONS.map(getSuggestionNotice),
      ...VOTE_REASONS.map(getVoteNotice),
    ];
    for (const notice of notices) {
      assert.match(notice.label, /^[A-Z_]+$/);
      assert.ok(!notice.message.includes(EM_DASH));
      assert.ok(!notice.label.includes(EM_DASH));
    }
  });
});
