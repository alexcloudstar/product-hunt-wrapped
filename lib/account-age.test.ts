import { test } from 'node:test';
import assert from 'node:assert/strict';

import { VETERAN_MIN_YEARS, getAccountAge, getAccountAgeHighlight } from './account-age';

const NOW = new Date('2026-12-04T12:00:00Z');

test('a member who joined years ago gets whole years and the join date', () => {
  const age = getAccountAge('2020-03-15T00:00:00Z', NOW);
  assert.equal(age.years, 6);
  assert.equal(age.joinedDate, 'March 15, 2020');
});

test('a member who joined this year has zero years and counts days', () => {
  const age = getAccountAge('2026-11-24T12:00:00Z', NOW);
  assert.equal(age.years, 0);
  assert.equal(age.totalDays, 10);
});

test('the veteran mark starts at the minimum number of years', () => {
  const justUnder = getAccountAge('2023-12-05T12:00:00Z', NOW);
  const exactlyAt = getAccountAge('2023-12-03T12:00:00Z', NOW);
  assert.equal(justUnder.years, VETERAN_MIN_YEARS - 1);
  assert.equal(justUnder.isVeteran, false);
  assert.equal(exactlyAt.years, VETERAN_MIN_YEARS);
  assert.equal(exactlyAt.isVeteran, true);
});

test('the headline counts years once there is at least one, otherwise days', () => {
  const longTime = getAccountAgeHighlight(getAccountAge('2020-03-15T00:00:00Z', NOW));
  const newcomer = getAccountAgeHighlight(getAccountAge('2026-11-24T12:00:00Z', NOW));
  assert.deepEqual(longTime, { highlight: '6 Year', rest: 'Journey', lead: 'A' });
  assert.deepEqual(newcomer, { highlight: '10 Days', rest: 'of Shipping', lead: null });
});
