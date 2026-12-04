import { test } from 'node:test';
import assert from 'node:assert/strict';

import { findLegacyClasses } from '@/test-support/legacy-classes';
import { toClasses } from '@/test-support/test-helpers';

import * as profileStyles from './profile-styles';
import { ERROR_TEXT_CLASS, PERSONA_RING_CLASS, PROFILE_PAGE_CLASS } from './profile-styles';
import { ERROR_COLOR_CLASS } from './ui-styles';

test('no shared profile style carries a legacy dark-theme class', () => {
  const styles: string[] = Object.values(profileStyles);
  assert.ok(styles.length > 0);
  for (const style of styles) {
    assert.equal(typeof style, 'string');
    assert.deepEqual(findLegacyClasses(style), [], style);
  }
});

test('a profile page paints its own persona tint and ink so its colour scope is complete', () => {
  const classes = toClasses(PROFILE_PAGE_CLASS);
  assert.ok(classes.includes('bg-persona-tint'));
  assert.ok(classes.includes('text-persona-ink'));
  assert.ok(classes.includes('min-h-dvh'));
});

test('profile error text uses the shared readable error colour', () => {
  const classes = toClasses(ERROR_TEXT_CLASS);
  assert.ok(classes.includes(ERROR_COLOR_CLASS));
  assert.ok(!classes.includes('text-red-500'));
});

test('the winner and current-year ring uses the persona ink so it reads at 3:1', () => {
  const classes = toClasses(PERSONA_RING_CLASS);
  assert.ok(classes.includes('ring-2'));
  assert.ok(classes.includes('ring-persona-ink'));
  assert.ok(!classes.includes('ring-persona'));
});
