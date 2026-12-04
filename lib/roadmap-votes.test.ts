import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { addVotedId, formatIdeaIndex, parseStoredVotes } from './roadmap-votes';

describe('parseStoredVotes', () => {
  it('returns no votes when nothing is stored', () => {
    assert.deepEqual(parseStoredVotes(null), []);
    assert.deepEqual(parseStoredVotes(''), []);
  });

  it('reads a stored list of ids', () => {
    assert.deepEqual(parseStoredVotes('["a","b"]'), ['a', 'b']);
  });

  it('ignores a stored value that is not a list', () => {
    assert.deepEqual(parseStoredVotes('{"a":true}'), []);
    assert.deepEqual(parseStoredVotes('42'), []);
    assert.deepEqual(parseStoredVotes('null'), []);
    assert.deepEqual(parseStoredVotes('"a"'), []);
  });

  it('keeps only the string ids from a mixed list', () => {
    assert.deepEqual(parseStoredVotes('["a",1,null,{"b":2},"c"]'), ['a', 'c']);
  });

  it('throws on malformed JSON so the caller can log it', () => {
    assert.throws(() => parseStoredVotes('[not json'), SyntaxError);
  });
});

describe('addVotedId', () => {
  it('appends a new id without changing the input', () => {
    const votedIds = ['a'];
    assert.deepEqual(addVotedId(votedIds, 'b'), ['a', 'b']);
    assert.deepEqual(votedIds, ['a']);
  });

  it('does not add the same id twice', () => {
    assert.deepEqual(addVotedId(['a', 'b'], 'a'), ['a', 'b']);
  });
});

describe('formatIdeaIndex', () => {
  it('shows a one-based index padded to two digits', () => {
    assert.equal(formatIdeaIndex(0), '01');
    assert.equal(formatIdeaIndex(8), '09');
    assert.equal(formatIdeaIndex(9), '10');
    assert.equal(formatIdeaIndex(122), '123');
  });
});
