import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  getMarqueeDurationSeconds,
  isMarqueeCopy,
  MARQUEE_MAKER_LIMIT,
  MIN_MARQUEE_DURATION_SECONDS,
  MIN_MARQUEE_MAKERS,
  NAME_MARQUEE_SECONDS_PER_ITEM,
  pickMarqueeYear,
  PREVIOUS_YEAR_OFFSET,
} from './marquee';

const CURRENT_YEAR = 2026;
const PREVIOUS_YEAR = 2025;

test('a full row of top makers takes at least 100s to loop', () => {
  assert.ok(
    getMarqueeDurationSeconds(MARQUEE_MAKER_LIMIT, NAME_MARQUEE_SECONDS_PER_ITEM) >= 100
  );
});

test('duration grows with item count so speed stays constant', () => {
  assert.equal(getMarqueeDurationSeconds(100, 3), 300);
  assert.equal(getMarqueeDurationSeconds(200, 3), 600);
});

test('duration never drops below the minimum', () => {
  assert.equal(getMarqueeDurationSeconds(1, 3), MIN_MARQUEE_DURATION_SECONDS);
  assert.equal(getMarqueeDurationSeconds(0, 3), MIN_MARQUEE_DURATION_SECONDS);
});

test('pickMarqueeYear uses the current year once it has enough makers', () => {
  assert.equal(pickMarqueeYear(CURRENT_YEAR, MIN_MARQUEE_MAKERS, 500), CURRENT_YEAR);
});

test('pickMarqueeYear falls back to the previous year while the current one is thin', () => {
  assert.equal(pickMarqueeYear(CURRENT_YEAR, MIN_MARQUEE_MAKERS - 1, 1), PREVIOUS_YEAR);
});

test('pickMarqueeYear keeps a thin current year when the previous one is empty', () => {
  assert.equal(pickMarqueeYear(CURRENT_YEAR, 3, 0), CURRENT_YEAR);
});

test('pickMarqueeYear hides the marquee when both years are empty', () => {
  assert.equal(pickMarqueeYear(CURRENT_YEAR, 0, 0), null);
});

test('pickMarqueeYear falls back by the previous year offset', () => {
  assert.equal(pickMarqueeYear(CURRENT_YEAR, 0, 1), CURRENT_YEAR - PREVIOUS_YEAR_OFFSET);
});

test('isMarqueeCopy marks every item after the first loop as a copy', () => {
  assert.equal(isMarqueeCopy(0, 3), false);
  assert.equal(isMarqueeCopy(2, 3), false);
  assert.equal(isMarqueeCopy(3, 3), true);
  assert.equal(isMarqueeCopy(8, 3), true);
});
