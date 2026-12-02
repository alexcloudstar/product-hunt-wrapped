import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  getMarqueeDurationSeconds,
  MARQUEE_MAKER_LIMIT,
  MIN_MARQUEE_DURATION_SECONDS,
  NAME_MARQUEE_SECONDS_PER_ITEM,
} from './marquee';

test('a full name row of makers takes at least 250s to loop', () => {
  assert.ok(
    getMarqueeDurationSeconds(MARQUEE_MAKER_LIMIT, NAME_MARQUEE_SECONDS_PER_ITEM) >= 250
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
