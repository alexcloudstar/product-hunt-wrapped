import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { MIN_MARQUEE_MAKERS } from './marquee';
import { getMarqueeLayout } from './marquee-layout';

const FULL_ROW = MIN_MARQUEE_MAKERS;
const SHORT_ROW = MIN_MARQUEE_MAKERS - 1;

describe('getMarqueeLayout', () => {
  it('animates a full row when motion is allowed', () => {
    assert.equal(
      getMarqueeLayout({ itemCount: FULL_ROW, isReducedMotion: false, isDecorative: false }),
      'animated',
    );
    assert.equal(
      getMarqueeLayout({ itemCount: FULL_ROW, isReducedMotion: false, isDecorative: true }),
      'animated',
    );
  });

  it('keeps a short row wrapped whatever the motion preference', () => {
    for (const isReducedMotion of [false, true]) {
      for (const isDecorative of [false, true]) {
        assert.equal(
          getMarqueeLayout({ itemCount: SHORT_ROW, isReducedMotion, isDecorative }),
          'wrapped',
        );
      }
    }
  });

  it('wraps a full maker row when reduced motion is preferred, so every link stays visible', () => {
    assert.equal(
      getMarqueeLayout({ itemCount: FULL_ROW, isReducedMotion: true, isDecorative: false }),
      'wrapped',
    );
  });

  it('clips a full decorative row to one still line when reduced motion is preferred', () => {
    assert.equal(
      getMarqueeLayout({ itemCount: FULL_ROW, isReducedMotion: true, isDecorative: true }),
      'clipped',
    );
  });
});
