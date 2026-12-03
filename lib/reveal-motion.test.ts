import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  REVEAL_FLOOD_DURATION_MS,
  REVEAL_FLOOD_SHOWN,
  getRevealFloodStart,
  getRevealTransition,
  toSeconds,
} from './reveal-motion';

const MAX_FLOOD_DURATION_MS = 900;

test('reduced motion cross-fades the persona in', () => {
  assert.deepEqual(getRevealTransition(true), { kind: 'fade', durationMs: 300 });
});

test('full motion floods the persona colour as a circle', () => {
  assert.deepEqual(getRevealTransition(false), {
    kind: 'circle',
    durationMs: REVEAL_FLOOD_DURATION_MS,
  });
});

test('the flood stays under the spec ceiling', () => {
  assert.ok(REVEAL_FLOOD_DURATION_MS < MAX_FLOOD_DURATION_MS);
});

test('the circle flood grows from nothing and the fade starts transparent', () => {
  assert.deepEqual(getRevealFloodStart('circle'), { scale: 0, opacity: 1 });
  assert.deepEqual(getRevealFloodStart('fade'), { scale: 1, opacity: 0 });
  assert.deepEqual(REVEAL_FLOOD_SHOWN, { scale: 1, opacity: 1 });
});

test('converts milliseconds to framer-motion seconds', () => {
  assert.equal(toSeconds(REVEAL_FLOOD_DURATION_MS), 0.7);
});
