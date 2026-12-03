import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  BADGE_CLASS,
  CARD_CLASS,
  PERSONA_CHIP_CLASS,
  RANK_ROW_TITLE_CLASS,
  STAT_GRID_CLASS,
  STAT_VALUE_CLASS,
  WRAPPED_MARK_CLASS,
  getPersonaIconTileClass,
  getRankRowClass,
  getUpvoteBoxClass,
} from './ui-block-styles';
import { findLegacyClasses } from './legacy-classes';

const toClasses = (value: string): string[] => value.split(' ');

const ALL_BLOCK_STYLES = [
  BADGE_CLASS,
  CARD_CLASS,
  PERSONA_CHIP_CLASS,
  RANK_ROW_TITLE_CLASS,
  STAT_GRID_CLASS,
  STAT_VALUE_CLASS,
  WRAPPED_MARK_CLASS,
  getPersonaIconTileClass('sm'),
  getPersonaIconTileClass('lg'),
  getRankRowClass(true),
  getRankRowClass(false),
  getUpvoteBoxClass(true),
  getUpvoteBoxClass(false),
];

test('no block style carries a legacy dark-theme class', () => {
  for (const styles of ALL_BLOCK_STYLES) {
    assert.deepEqual(findLegacyClasses(styles), [], styles);
  }
});

test('stat values truncate and keep digits aligned', () => {
  const classes = toClasses(STAT_VALUE_CLASS);
  assert.ok(classes.includes('truncate'));
  assert.ok(classes.includes('tabular-nums'));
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
  assert.ok(active.includes('text-persona'));
  assert.ok(!toClasses(getUpvoteBoxClass(false)).includes('border-persona'));
});

test('the persona chip is a persona fill with readable text', () => {
  const classes = toClasses(PERSONA_CHIP_CLASS);
  assert.ok(classes.includes('bg-persona'));
  assert.ok(classes.includes('text-persona-on'));
});
