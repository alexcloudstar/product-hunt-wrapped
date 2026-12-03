import { test } from 'node:test';
import assert from 'node:assert/strict';

import { formatCount } from './format-count';

test('formatCount groups thousands the en-US way', () => {
  assert.equal(formatCount(0), '0');
  assert.equal(formatCount(1300), '1,300');
  assert.equal(formatCount(1234567), '1,234,567');
});
