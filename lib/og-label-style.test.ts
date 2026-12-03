import { test } from 'node:test';
import assert from 'node:assert/strict';

import { SECONDARY_TEXT_OPACITY, getOgLabelStyle } from './og-label-style';

test('labels on a persona fill render at full strength', () => {
  assert.deepEqual(getOgLabelStyle(true), {});
});

test('labels on a tint or white box keep the secondary opacity', () => {
  assert.deepEqual(getOgLabelStyle(false), { opacity: SECONDARY_TEXT_OPACITY });
});
