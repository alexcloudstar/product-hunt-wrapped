import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  getMarqueeDurationSeconds,
  MIN_MARQUEE_DURATION_SECONDS,
} from './marquee';

test('duration grows with item count so speed stays constant', () => {
  assert.equal(getMarqueeDurationSeconds(100, 3), 300);
  assert.equal(getMarqueeDurationSeconds(200, 3), 600);
});

test('duration never drops below the minimum', () => {
  assert.equal(getMarqueeDurationSeconds(1, 3), MIN_MARQUEE_DURATION_SECONDS);
  assert.equal(getMarqueeDurationSeconds(0, 3), MIN_MARQUEE_DURATION_SECONDS);
});
