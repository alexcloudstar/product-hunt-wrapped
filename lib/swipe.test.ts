import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { getSwipeDirection } from './swipe';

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
