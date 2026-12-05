import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  getMarqueeDurationSeconds,
  getYearMakerCount,
  isMarqueeCopy,
  MARQUEE_MAKER_LIMIT,
  MIN_MARQUEE_DURATION_SECONDS,
  MIN_MARQUEE_MAKERS,
  NAME_MARQUEE_SECONDS_PER_ITEM,
  pickMarqueeYear,
  PREVIOUS_YEAR_OFFSET,
  RECAP_MARQUEE_SECONDS_PER_ITEM,
  shouldAnimateMarquee,
} from './marquee';

const CURRENT_YEAR = 2026;
const PREVIOUS_YEAR = 2025;

test('a full row of top makers takes at least 85s to loop', () => {
  assert.ok(getMarqueeDurationSeconds(MARQUEE_MAKER_LIMIT, NAME_MARQUEE_SECONDS_PER_ITEM) >= 85);
});

test('name marquee runs 15 percent faster than the old 5s per item', () => {
  assert.equal(NAME_MARQUEE_SECONDS_PER_ITEM, 4.25);
});

test('recap marquee runs 15 percent faster than the old 8s per item', () => {
  assert.equal(RECAP_MARQUEE_SECONDS_PER_ITEM, 6.8);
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

test('pickMarqueeYear keeps the current year even while it is thin', () => {
  assert.equal(pickMarqueeYear(CURRENT_YEAR, MIN_MARQUEE_MAKERS - 1, 500), CURRENT_YEAR);
  assert.equal(pickMarqueeYear(CURRENT_YEAR, 3, 0), CURRENT_YEAR);
});

test('pickMarqueeYear falls back to the previous year only when the current one is empty', () => {
  assert.equal(pickMarqueeYear(CURRENT_YEAR, 0, 1), PREVIOUS_YEAR);
});

test('pickMarqueeYear hides the marquee when both years are empty', () => {
  assert.equal(pickMarqueeYear(CURRENT_YEAR, 0, 0), null);
});

test('pickMarqueeYear falls back by the previous year offset', () => {
  assert.equal(pickMarqueeYear(CURRENT_YEAR, 0, 1), CURRENT_YEAR - PREVIOUS_YEAR_OFFSET);
});

test('getYearMakerCount reads the visible maker count of a year', () => {
  const years = [
    { year: CURRENT_YEAR, count: 4 },
    { year: PREVIOUS_YEAR, count: 31 },
  ];
  assert.equal(getYearMakerCount(years, CURRENT_YEAR), 4);
  assert.equal(getYearMakerCount(years, PREVIOUS_YEAR), 31);
});

test('getYearMakerCount is zero for a year nobody launched in', () => {
  assert.equal(getYearMakerCount([{ year: CURRENT_YEAR, count: 4 }], PREVIOUS_YEAR), 0);
});

test('isMarqueeCopy marks every item after the first loop as a copy', () => {
  assert.equal(isMarqueeCopy(0, 3), false);
  assert.equal(isMarqueeCopy(2, 3), false);
  assert.equal(isMarqueeCopy(3, 3), true);
  assert.equal(isMarqueeCopy(8, 3), true);
});

test('shouldAnimateMarquee keeps a short list static so nobody appears three times', () => {
  assert.equal(shouldAnimateMarquee(0), false);
  assert.equal(shouldAnimateMarquee(1), false);
  assert.equal(shouldAnimateMarquee(MIN_MARQUEE_MAKERS - 1), false);
});

test('shouldAnimateMarquee loops once the list reaches the minimum', () => {
  assert.equal(shouldAnimateMarquee(MIN_MARQUEE_MAKERS), true);
  assert.equal(shouldAnimateMarquee(MARQUEE_MAKER_LIMIT), true);
});
