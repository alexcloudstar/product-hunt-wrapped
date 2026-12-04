import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { isRevealableYear, shouldRevealYear } from './reveal';

const CURRENT_YEAR = 2026;
const PAST_YEAR = 2025;

describe('shouldRevealYear', () => {
  it('reveals the current year when stats are kept', () => {
    assert.equal(
      shouldRevealYear({
        year: CURRENT_YEAR,
        currentYear: CURRENT_YEAR,
        isStatsRemoved: false,
        revealedYears: [],
      }),
      true,
    );
  });

  it('skips a past year', () => {
    assert.equal(
      shouldRevealYear({
        year: PAST_YEAR,
        currentYear: CURRENT_YEAR,
        isStatsRemoved: false,
        revealedYears: [],
      }),
      false,
    );
  });

  it('skips the current year once stats are removed', () => {
    assert.equal(
      shouldRevealYear({
        year: CURRENT_YEAR,
        currentYear: CURRENT_YEAR,
        isStatsRemoved: true,
        revealedYears: [],
      }),
      false,
    );
  });

  it('skips the current year once it is already revealed', () => {
    assert.equal(
      shouldRevealYear({
        year: CURRENT_YEAR,
        currentYear: CURRENT_YEAR,
        isStatsRemoved: false,
        revealedYears: [PAST_YEAR, CURRENT_YEAR],
      }),
      false,
    );
  });

  it('still reveals when only other years are revealed', () => {
    assert.equal(
      shouldRevealYear({
        year: CURRENT_YEAR,
        currentYear: CURRENT_YEAR,
        isStatsRemoved: false,
        revealedYears: [PAST_YEAR],
      }),
      true,
    );
  });
});

describe('isRevealableYear', () => {
  it('accepts the first wrap year, a past year and the current year', () => {
    assert.equal(isRevealableYear(2013, CURRENT_YEAR), true);
    assert.equal(isRevealableYear(2025, CURRENT_YEAR), true);
    assert.equal(isRevealableYear(2026, CURRENT_YEAR), true);
  });

  it('rejects years outside the range', () => {
    assert.equal(isRevealableYear(2012, CURRENT_YEAR), false);
    assert.equal(isRevealableYear(2027, CURRENT_YEAR), false);
  });

  it('rejects non-integers and non-numbers', () => {
    assert.equal(isRevealableYear(2025.5, CURRENT_YEAR), false);
    assert.equal(isRevealableYear('2025', CURRENT_YEAR), false);
    assert.equal(isRevealableYear(Number.NaN, CURRENT_YEAR), false);
    assert.equal(isRevealableYear(null, CURRENT_YEAR), false);
  });
});
