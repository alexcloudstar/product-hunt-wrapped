import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  FILTER_LIST_CLASS,
  LEADERBOARD_CELL_X_CLASS,
  LEADERBOARD_RANK_CELL_CLASS,
  LEADERBOARD_TITLE_CLASS,
  PERSONA_LIST_CLASS,
  getPersonaItemClass,
} from './leaderboard-styles';

const SCROLLING_CLASSES = ['overflow-x-auto', 'overflow-x-scroll'];
const OVERSIZED_CLASSES = ['min-h-11', 'h-11', 'text-4xl'];

const toClasses = (value: string): string[] => value.split(' ');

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

test('the rank column stays narrow on small phones so names have room', () => {
  const classes = toClasses(LEADERBOARD_RANK_CELL_CLASS);
  assert.ok(classes.includes('w-9'));
  assert.ok(classes.includes('pl-3'));
  assert.ok(classes.includes('min-[400px]:w-12'));
  assert.ok(classes.includes('min-[400px]:pl-4'));
});

test('table cells widen their side padding once the screen allows it', () => {
  const classes = toClasses(LEADERBOARD_CELL_X_CLASS);
  assert.ok(classes.includes('px-3'));
  assert.ok(classes.includes('min-[400px]:px-4'));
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

test('title shrinks so it fits phones and the lg sidebar', () => {
  const classes = toClasses(LEADERBOARD_TITLE_CLASS);
  assert.ok(classes.some((value) => value.startsWith('text-[clamp(')));
  assert.ok(classes.some((value) => value.startsWith('lg:text-[')));
  for (const oversized of OVERSIZED_CLASSES) {
    assert.ok(!classes.includes(oversized), oversized);
  }
});
