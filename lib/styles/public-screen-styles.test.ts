import { test } from 'node:test';
import assert from 'node:assert/strict';

import { findLegacyClasses } from '@/test-support/legacy-classes';
import { toClasses } from '@/test-support/test-helpers';

import * as publicScreenStyles from './public-screen-styles';
import {
  ACCENT_HIGHLIGHT_CLASS,
  AFFILIATION_NOTE_CLASS,
  EYEBROW_CLASS,
  PUBLIC_SCREEN_CLASS,
} from './public-screen-styles';
import * as roadmapStyles from './roadmap-styles';

const MUTED_TEXT_CLASS = 'text-persona-muted';

const collectStrings = (exported: unknown): string[] => {
  if (typeof exported === 'string') return [exported];
  if (typeof exported === 'object' && exported !== null) {
    return Object.values(exported).flatMap(collectStrings);
  }
  return [];
};

test('public screens sit on the warm tint with ink text', () => {
  const classes = toClasses(PUBLIC_SCREEN_CLASS);
  assert.ok(classes.includes('min-h-dvh'));
  assert.ok(classes.includes('bg-persona-tint'));
  assert.ok(classes.includes('text-persona-ink'));
});

test('accent words sit on fixed orange with the readable brand ink', () => {
  const classes = toClasses(ACCENT_HIGHLIGHT_CLASS);
  assert.ok(classes.includes('bg-ph'));
  assert.ok(classes.includes('text-ph-ink'));
  assert.ok(!classes.includes('text-ph'));
});

test('secondary copy on public screens uses the muted persona token', () => {
  for (const style of [EYEBROW_CLASS, AFFILIATION_NOTE_CLASS]) {
    assert.ok(toClasses(style).includes(MUTED_TEXT_CLASS), style);
  }
});

test('no public screen or roadmap style export carries a legacy dark class', () => {
  const styles = [
    ...Object.values(publicScreenStyles).flatMap(collectStrings),
    ...Object.values(roadmapStyles).flatMap(collectStrings),
  ];
  assert.ok(styles.length > 0);
  for (const style of styles) {
    assert.deepEqual(findLegacyClasses(style), [], style);
  }
});
