import { test } from 'node:test';
import assert from 'node:assert/strict';

import * as leaderboardStyles from './leaderboard-styles';
import {
  FILTER_LIST_CLASS,
  LEADERBOARD_NAME_CLASS,
  LEADERBOARD_RANK_CLASS,
  LEADERBOARD_ROW_CLASS,
  LEADERBOARD_TITLE_CLASS,
  PERSONA_LIST_CLASS,
  getAvatarRingClass,
  getPersonaItemClass,
} from './leaderboard-styles';
import { findLegacyClasses } from './legacy-classes';

const SCROLLING_CLASSES = ['overflow-x-auto', 'overflow-x-scroll'];
const OVERSIZED_CLASSES = ['min-h-11', 'h-11', 'text-4xl'];
const STYLE_FUNCTION_VARIANTS = [true, false];

type StyleFunction = (variant: boolean) => string;

const toClasses = (value: string): string[] => value.split(' ');

const isStyleFunction = (value: unknown): value is StyleFunction =>
  typeof value === 'function';

const flattenStyles = (exported: unknown): string[] => {
  if (typeof exported === 'string') {
    return [exported];
  }
  if (isStyleFunction(exported)) {
    return STYLE_FUNCTION_VARIANTS.map((variant) => exported(variant));
  }
  return [];
};

test('no leaderboard style export carries a legacy dark class', () => {
  const styles = Object.values(leaderboardStyles).flatMap(flattenStyles);
  assert.ok(styles.length > 0);
  for (const style of styles) {
    assert.deepEqual(findLegacyClasses(style), [], style);
  }
});

test('filter rows wrap instead of scrolling sideways', () => {
  for (const listClass of [FILTER_LIST_CLASS, PERSONA_LIST_CLASS]) {
    const classes = toClasses(listClass);
    assert.ok(classes.includes('flex-wrap'));
    for (const scrolling of SCROLLING_CLASSES) {
      assert.ok(!classes.includes(scrolling), scrolling);
    }
  }
});

test('persona list stacks into a single column from lg', () => {
  const classes = toClasses(PERSONA_LIST_CLASS);
  assert.ok(classes.includes('lg:flex-col'));
  assert.ok(classes.includes('lg:flex-nowrap'));
});

test('chip rows and the persona column have breathing room', () => {
  assert.ok(toClasses(FILTER_LIST_CLASS).includes('gap-2'));
  assert.ok(toClasses(PERSONA_LIST_CLASS).includes('lg:gap-1.5'));
});

test('persona rows get wider side padding from lg', () => {
  for (const isSelected of [true, false]) {
    assert.ok(toClasses(getPersonaItemClass(isSelected)).includes('lg:px-4'));
  }
});

test('persona items are 32px chips that become full-width rows from lg', () => {
  for (const isSelected of [true, false]) {
    const classes = toClasses(getPersonaItemClass(isSelected));
    assert.ok(classes.includes('h-8'));
    assert.ok(classes.includes('lg:w-full'));
    assert.ok(classes.includes('lg:justify-between'));
    assert.ok(!classes.includes('min-h-11'));
  }
  assert.ok(toClasses(getPersonaItemClass(true)).includes('bg-persona'));
  assert.ok(!toClasses(getPersonaItemClass(false)).includes('bg-persona'));
});

test('the rank column stays narrow on small phones so names have room', () => {
  const classes = toClasses(LEADERBOARD_RANK_CLASS);
  assert.ok(classes.includes('w-6'));
  assert.ok(classes.includes('shrink-0'));
  assert.ok(classes.includes('min-[400px]:w-8'));
});

test('title shrinks so it fits phones and the lg sidebar', () => {
  const classes = toClasses(LEADERBOARD_TITLE_CLASS);
  assert.ok(classes.some((value) => value.startsWith('text-[clamp(')));
  assert.ok(classes.some((value) => value.startsWith('lg:text-[')));
  for (const oversized of OVERSIZED_CLASSES) {
    assert.ok(!classes.includes(oversized), oversized);
  }
});

test('rows are white rounded cards without a highlight ring', () => {
  const classes = toClasses(LEADERBOARD_ROW_CLASS);
  assert.ok(classes.includes('bg-white'));
  assert.ok(classes.includes('rounded-2xl'));
  assert.ok(!classes.includes('ring-2'));
  assert.ok(!classes.includes('ring-ph'));
});

test('avatars are ringed in the row persona colour', () => {
  const classes = toClasses(getAvatarRingClass());
  assert.ok(classes.includes('ring-2'));
  assert.ok(classes.includes('ring-persona'));
});

test('long maker names truncate instead of pushing the row wider', () => {
  const classes = toClasses(LEADERBOARD_NAME_CLASS);
  assert.ok(classes.includes('truncate'));
  assert.ok(classes.includes('min-w-0'));
  assert.ok(classes.includes('max-w-full'));
});
