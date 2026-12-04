import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { readSuggestionOutcome, readVoteOutcome } from './roadmap-write-outcome';

const LIMIT = 3;

describe('readSuggestionOutcome', () => {
  it('reports the inserted code when under the limit', () => {
    assert.deepEqual(readSuggestionOutcome([{ total: 2, code: 'DARK_1234' }], LIMIT), {
      kind: 'inserted',
      code: 'DARK_1234',
    });
  });

  it('reports rate limited when the count reached the limit', () => {
    assert.deepEqual(readSuggestionOutcome([{ total: 3, code: null }], LIMIT), {
      kind: 'rate_limited',
    });
  });

  it('reports a taken code when under the limit but nothing was inserted', () => {
    assert.deepEqual(readSuggestionOutcome([{ total: 0, code: null }], LIMIT), {
      kind: 'code_taken',
    });
  });

  it('accepts a numeric string count', () => {
    assert.deepEqual(readSuggestionOutcome([{ total: '5', code: null }], LIMIT), {
      kind: 'rate_limited',
    });
  });

  it('throws on a malformed result', () => {
    assert.throws(() => readSuggestionOutcome([], LIMIT));
    assert.throws(() => readSuggestionOutcome(null, LIMIT));
    assert.throws(() => readSuggestionOutcome([{ total: 'many', code: null }], LIMIT));
    assert.throws(() => readSuggestionOutcome([{ total: 1, code: 7 }], LIMIT));
  });
});

describe('readVoteOutcome', () => {
  it('reports inserted when a row id came back', () => {
    assert.equal(readVoteOutcome([{ total: 0, id: 'abc' }], LIMIT), 'inserted');
  });

  it('reports rate limited when the count reached the limit', () => {
    assert.equal(readVoteOutcome([{ total: 3, id: null }], LIMIT), 'rate_limited');
  });

  it('reports already voted when under the limit but nothing was inserted', () => {
    assert.equal(readVoteOutcome([{ total: 1, id: null }], LIMIT), 'already_voted');
  });

  it('throws on a malformed result', () => {
    assert.throws(() => readVoteOutcome([{}], LIMIT));
    assert.throws(() => readVoteOutcome('rows', LIMIT));
  });
});
