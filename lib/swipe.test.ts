import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { getSwipeDirection, shouldIgnoreClickAfterSwipe } from './swipe';

describe('getSwipeDirection', () => {
  it('returns next for a left swipe', () => {
    assert.equal(getSwipeDirection(-60, 0), 'next');
  });

  it('returns prev for a right swipe', () => {
    assert.equal(getSwipeDirection(60, 0), 'prev');
  });

  it('accepts the minimum distance exactly', () => {
    assert.equal(getSwipeDirection(-50, 0), 'next');
  });

  it('ignores movement under the minimum distance', () => {
    assert.equal(getSwipeDirection(-49, 0), null);
  });

  it('ignores mostly vertical movement', () => {
    assert.equal(getSwipeDirection(-60, 50), null);
  });

  it('accepts movement at the axis ratio', () => {
    assert.equal(getSwipeDirection(-75, 50), 'next');
  });

  it('ignores no movement', () => {
    assert.equal(getSwipeDirection(0, 0), null);
  });
});

describe('shouldIgnoreClickAfterSwipe', () => {
  const SWIPE_AT_MS = 10_000;

  it('keeps a click when no swipe happened', () => {
    assert.equal(shouldIgnoreClickAfterSwipe(null, SWIPE_AT_MS), false);
  });

  it('ignores the click a swipe fires right after it', () => {
    assert.equal(shouldIgnoreClickAfterSwipe(SWIPE_AT_MS, SWIPE_AT_MS + 20), true);
  });

  it('ignores a click exactly 500 ms after the swipe', () => {
    assert.equal(shouldIgnoreClickAfterSwipe(SWIPE_AT_MS, SWIPE_AT_MS + 500), true);
  });

  it('keeps a click that comes later than 500 ms after the swipe', () => {
    assert.equal(shouldIgnoreClickAfterSwipe(SWIPE_AT_MS, SWIPE_AT_MS + 501), false);
  });

  it('keeps a click stamped before the swipe', () => {
    assert.equal(shouldIgnoreClickAfterSwipe(SWIPE_AT_MS, SWIPE_AT_MS - 1), false);
  });
});
