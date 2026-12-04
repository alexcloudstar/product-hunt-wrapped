import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  LEADERBOARD_SKELETON_FILTER_COUNT,
  LEADERBOARD_SKELETON_ROW_COUNT,
  LOADING_LABEL,
  SKELETON_BLOCK_CLASS,
  getPlaceholderKeys,
} from './loading-skeleton';

test('placeholder keys are unique and match the requested count', () => {
  assert.deepEqual(getPlaceholderKeys(3), [0, 1, 2]);
  assert.deepEqual(getPlaceholderKeys(0), []);
});

test('skeleton blocks pulse only when the visitor allows motion', () => {
  const classes = SKELETON_BLOCK_CLASS.split(' ');
  assert.ok(classes.includes('motion-safe:animate-pulse'));
  assert.equal(classes.includes('animate-pulse'), false);
});

test('the leaderboard skeleton shows rows and filter chips', () => {
  assert.ok(LEADERBOARD_SKELETON_ROW_COUNT > 0);
  assert.ok(LEADERBOARD_SKELETON_FILTER_COUNT > 0);
});

test('loading states announce themselves to screen readers', () => {
  assert.equal(LOADING_LABEL, 'Loading');
});
