import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { getLoadBarAnimation, LOAD_BAR_START } from './roadmap-motion';

describe('getLoadBarAnimation', () => {
  it('loops the bar across the track when motion is allowed', () => {
    const animation = getLoadBarAnimation(false);
    assert.deepEqual(animation.animate, { x: '100%' });
    assert.equal(animation.transition.repeat, Infinity);
    assert.equal(animation.transition.ease, 'linear');
    assert.ok((animation.transition.duration ?? 0) > 0);
  });

  it('parks the bar in view with no movement when reduced motion is preferred', () => {
    const animation = getLoadBarAnimation(true);
    assert.deepEqual(animation.animate, { x: '0%' });
    assert.equal(animation.transition.duration, 0);
    assert.equal(animation.transition.repeat, undefined);
  });

  it('starts off the track so server and client render the same first frame', () => {
    assert.deepEqual(LOAD_BAR_START, { x: '-100%' });
  });
});
