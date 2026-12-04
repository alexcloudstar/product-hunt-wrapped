import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  buildSuggestionCode,
  CODE_PREFIX_MAX_LENGTH,
  FALLBACK_CODE_PREFIX,
  FOREIGN_KEY_VIOLATION,
  hasPostgresErrorCode,
  isOverLimit,
  isUuid,
  SUGGESTION_LIMIT_PER_WINDOW,
  SUGGESTION_MAX_LENGTH,
  SUGGESTION_MIN_LENGTH,
  SUGGESTION_WINDOW_HOURS,
  validateSuggestionTitle,
  VOTE_LIMIT_PER_WINDOW,
  VOTE_WINDOW_HOURS,
} from './roadmap-guard';

const CODE_COLUMN_MAX_LENGTH = 50;
const LOWEST_RANDOM = 0;
const HIGHEST_RANDOM = 0.9999999;

describe('limits', () => {
  it('caps votes per hour and suggestions per day', () => {
    assert.equal(VOTE_LIMIT_PER_WINDOW, 30);
    assert.equal(VOTE_WINDOW_HOURS, 1);
    assert.equal(SUGGESTION_LIMIT_PER_WINDOW, 3);
    assert.equal(SUGGESTION_WINDOW_HOURS, 24);
  });
});

describe('isOverLimit', () => {
  it('allows counts below the limit', () => {
    assert.equal(isOverLimit(2, 3), false);
  });

  it('blocks once the limit is reached', () => {
    assert.equal(isOverLimit(3, 3), true);
    assert.equal(isOverLimit(4, 3), true);
  });
});

describe('validateSuggestionTitle', () => {
  it('trims and accepts a normal title', () => {
    assert.deepEqual(validateSuggestionTitle('  Dark mode  '), { ok: true, title: 'Dark mode' });
  });

  it('rejects titles shorter than the minimum after trimming', () => {
    assert.deepEqual(validateSuggestionTitle('  ab   '), { ok: false, error: 'too_short' });
    assert.equal(SUGGESTION_MIN_LENGTH, 3);
  });

  it('rejects non string input as too short', () => {
    assert.deepEqual(validateSuggestionTitle(undefined), { ok: false, error: 'too_short' });
    assert.deepEqual(validateSuggestionTitle(42), { ok: false, error: 'too_short' });
  });

  it('accepts exactly the maximum length', () => {
    const title = 'a'.repeat(SUGGESTION_MAX_LENGTH);
    assert.deepEqual(validateSuggestionTitle(title), { ok: true, title });
  });

  it('rejects titles longer than the column allows', () => {
    const title = 'a'.repeat(SUGGESTION_MAX_LENGTH + 1);
    assert.deepEqual(validateSuggestionTitle(title), { ok: false, error: 'too_long' });
    assert.equal(SUGGESTION_MAX_LENGTH, 255);
  });

  it('counts characters the way Postgres does', () => {
    const title = '\u{1F680}'.repeat(SUGGESTION_MAX_LENGTH);
    assert.deepEqual(validateSuggestionTitle(title), { ok: true, title });
  });
});

describe('isUuid', () => {
  it('accepts a uuid', () => {
    assert.equal(isUuid('3f2b8c1e-9a4d-4e7f-8b6a-1c2d3e4f5a6b'), true);
    assert.equal(isUuid('3F2B8C1E-9A4D-4E7F-8B6A-1C2D3E4F5A6B'), true);
  });

  it('rejects anything else', () => {
    assert.equal(isUuid('not-a-uuid'), false);
    assert.equal(isUuid(''), false);
    assert.equal(isUuid(null), false);
    assert.equal(isUuid('3f2b8c1e-9a4d-4e7f-8b6a-1c2d3e4f5a6b; drop'), false);
  });
});

describe('buildSuggestionCode', () => {
  it('uses the first word as an uppercase prefix with a four digit suffix', () => {
    assert.equal(
      buildSuggestionCode('dark mode please', () => LOWEST_RANDOM),
      'DARK_1000',
    );
    assert.equal(
      buildSuggestionCode('dark mode please', () => HIGHEST_RANDOM),
      'DARK_9999',
    );
  });

  it('strips non letters from the prefix', () => {
    assert.equal(
      buildSuggestionCode('API-v2 access', () => LOWEST_RANDOM),
      'APIV_1000',
    );
  });

  it('falls back when the first word has no letters', () => {
    assert.equal(
      buildSuggestionCode('2027 stats', () => LOWEST_RANDOM),
      `${FALLBACK_CODE_PREFIX}_1000`,
    );
  });

  it('keeps long prefixes within the code column', () => {
    const code = buildSuggestionCode('a'.repeat(SUGGESTION_MAX_LENGTH), () => HIGHEST_RANDOM);
    assert.equal(code, `${'A'.repeat(CODE_PREFIX_MAX_LENGTH)}_9999`);
    assert.ok(code.length <= CODE_COLUMN_MAX_LENGTH);
  });
});

describe('hasPostgresErrorCode', () => {
  it('finds the code on the error itself', () => {
    const error = Object.assign(new Error('fk'), { code: FOREIGN_KEY_VIOLATION });
    assert.equal(hasPostgresErrorCode(error, FOREIGN_KEY_VIOLATION), true);
  });

  it('finds the code on a wrapped cause', () => {
    const cause = Object.assign(new Error('fk'), { code: FOREIGN_KEY_VIOLATION });
    const error = new Error('Failed query', { cause });
    assert.equal(hasPostgresErrorCode(error, FOREIGN_KEY_VIOLATION), true);
  });

  it('returns false for other errors', () => {
    const error = Object.assign(new Error('other'), { code: '42P01' });
    assert.equal(hasPostgresErrorCode(error, FOREIGN_KEY_VIOLATION), false);
    assert.equal(hasPostgresErrorCode('boom', FOREIGN_KEY_VIOLATION), false);
    assert.equal(hasPostgresErrorCode(null, FOREIGN_KEY_VIOLATION), false);
  });
});
