import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  FADE_HIDDEN,
  FADE_SHOWN,
  FILL_EMPTY,
  FILL_FULL,
  REDUCED_MOTION_PREFERENCE,
} from './motion-config';

test('every animation follows the visitor reduced-motion setting', () => {
  assert.equal(REDUCED_MOTION_PREFERENCE, 'user');
});

test('a fade runs from fully hidden to fully shown', () => {
  assert.ok(FADE_HIDDEN.opacity < FADE_SHOWN.opacity);
  assert.equal(FADE_HIDDEN.opacity, 0);
  assert.equal(FADE_SHOWN.opacity, 1);
});

test('a progress fill grows from empty to the full track', () => {
  assert.equal(FILL_EMPTY.width, 0);
  assert.equal(FILL_FULL.width, '100%');
});
