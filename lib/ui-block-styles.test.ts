import { test } from 'node:test';
import assert from 'node:assert/strict';

import * as blockStyles from './ui-block-styles';
import {
  CARD_CLASS,
  PERSONA_CHIP_CLASS,
  RANK_ROW_TITLE_CLASS,
  STAT_BOX_WIDE_CLASS,
  STAT_VALUE_CLASS,
  WRAPPED_MARK_CLASS,
  getPersonaIconTileClass,
  getRankRowClass,
  getUpvoteBoxClass,
} from './ui-block-styles';
import { findLegacyClasses } from './legacy-classes';

const MIN_SWEPT_STYLE_COUNT = 20;
const STYLE_FUNCTION_VARIANTS: unknown[] = [true, false, 'sm', 'lg'];

type StyleFunction = (variant: never) => string;

const toClasses = (value: string): string[] => value.split(' ');

const flattenStyles = (exported: unknown): string[] => {
  if (typeof exported === 'string') {
    return [exported];
  }
  if (typeof exported === 'function') {
    return STYLE_FUNCTION_VARIANTS.map((variant) =>
      (exported as StyleFunction)(variant as never),
    );
  }
  if (typeof exported === 'object' && exported !== null) {
    return Object.values(exported).flatMap(flattenStyles);
  }
  return [];
};

const ALL_BLOCK_STYLES = Object.values(blockStyles).flatMap(flattenStyles);

test('the sweep reaches every exported style string, function and record', () => {
  assert.ok(ALL_BLOCK_STYLES.length >= MIN_SWEPT_STYLE_COUNT);
  for (const styles of ALL_BLOCK_STYLES) {
    assert.equal(typeof styles, 'string');
  }
  for (const [name, exported] of Object.entries(blockStyles)) {
    assert.ok(flattenStyles(exported).length > 0, name);
  }
});

test('no block style carries a legacy dark-theme class', () => {
  for (const styles of ALL_BLOCK_STYLES) {
    assert.deepEqual(findLegacyClasses(styles), [], styles);
  }
});

test('cards use the theme radius and shadow tokens', () => {
  const classes = CARD_CLASS.split(' ');
  assert.ok(classes.includes('rounded-card'));
  assert.ok(classes.includes('shadow-card'));
});

test('stat values truncate and keep digits aligned', () => {
  const classes = toClasses(STAT_VALUE_CLASS);
  assert.ok(classes.includes('truncate'));
  assert.ok(classes.includes('tabular-nums'));
});

test('wide stats span both grid columns', () => {
  assert.ok(toClasses(STAT_BOX_WIDE_CLASS).includes('col-span-2'));
});

test('the wrapped mark never wraps onto two lines', () => {
  assert.ok(toClasses(WRAPPED_MARK_CLASS).includes('whitespace-nowrap'));
});

test('rank row titles truncate', () => {
  assert.ok(toClasses(RANK_ROW_TITLE_CLASS).includes('truncate'));
});

test('a highlighted rank row is visibly different and ringed', () => {
  assert.notEqual(getRankRowClass(true), getRankRowClass(false));
  assert.ok(toClasses(getRankRowClass(true)).includes('ring-2'));
  assert.ok(!toClasses(getRankRowClass(false)).includes('ring-2'));
});

test('the large persona icon tile is tilted', () => {
  assert.ok(toClasses(getPersonaIconTileClass('lg')).includes('-rotate-6'));
  assert.notEqual(getPersonaIconTileClass('lg'), getPersonaIconTileClass('sm'));
});

test('an active upvote box uses the persona colour', () => {
  const active = toClasses(getUpvoteBoxClass(true));
  assert.ok(active.includes('border-persona'));
  assert.ok(active.includes('bg-persona'));
  assert.ok(!toClasses(getUpvoteBoxClass(false)).includes('border-persona'));
});

test('the persona chip is a persona fill with readable text', () => {
  const classes = toClasses(PERSONA_CHIP_CLASS);
  assert.ok(classes.includes('bg-persona'));
  assert.ok(classes.includes('text-persona-on'));
});

test('an active upvote box is a filled persona box with no bare persona text', () => {
  const active = toClasses(getUpvoteBoxClass(true));
  assert.ok(active.includes('bg-persona'));
  assert.ok(active.includes('text-persona-on'));
  assert.ok(!active.includes('text-persona'));
  assert.ok(!active.includes('bg-white'));
  assert.ok(toClasses(getUpvoteBoxClass(false)).includes('bg-white'));
});
