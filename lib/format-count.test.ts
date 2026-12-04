import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  NO_VALUE_LABEL,
  formatCount,
  formatCountWithNoun,
  formatRank,
  pluralize,
} from './format-count';

test('formatCount groups thousands the en-US way', () => {
  assert.equal(formatCount(0), '0');
  assert.equal(formatCount(1300), '1,300');
  assert.equal(formatCount(1234567), '1,234,567');
});

test('formatRank prefixes a rank with a hash', () => {
  assert.equal(formatRank(1), '#1');
  assert.equal(formatRank(42), '#42');
});

test('formatRank shows the no-value label when there is no rank', () => {
  assert.equal(formatRank(null), NO_VALUE_LABEL);
  assert.notEqual(NO_VALUE_LABEL, '');
});

test('pluralize keeps the singular only for exactly one, in either direction', () => {
  assert.equal(pluralize(1, 'launch', 'launches'), 'launch');
  assert.equal(pluralize(-1, 'place', 'places'), 'place');
  assert.equal(pluralize(0, 'launch', 'launches'), 'launches');
  assert.equal(pluralize(2, 'launch', 'launches'), 'launches');
  assert.equal(pluralize(-3, 'place', 'places'), 'places');
});

test('formatCountWithNoun groups the count and picks the matching noun', () => {
  assert.equal(formatCountWithNoun(1, 'upvote', 'upvotes'), '1 upvote');
  assert.equal(formatCountWithNoun(1200, 'upvote', 'upvotes'), '1,200 upvotes');
  assert.equal(formatCountWithNoun(0, 'comment', 'comments'), '0 comments');
});
