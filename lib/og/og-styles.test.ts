import { test } from 'node:test';
import assert from 'node:assert/strict';

import { WRAP_YEAR } from '@/lib/year';

import { OG_BRAND_INITIAL, OG_BRAND_LABEL } from './og-styles';

const PH_WORDMARK_PATTERN = /\bPH\b|Product Hunt/;

test('the share image brand mark is our own Wrapped mark for the wrap year', () => {
  assert.equal(OG_BRAND_LABEL, `Wrapped ${WRAP_YEAR}`);
  assert.equal(OG_BRAND_INITIAL, 'W');
});

test('the share image brand mark never uses a Product Hunt wordmark', () => {
  assert.equal(PH_WORDMARK_PATTERN.test(OG_BRAND_LABEL), false);
});
