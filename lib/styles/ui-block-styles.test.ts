import { test } from 'node:test';
import assert from 'node:assert/strict';

import { findLegacyClasses } from '@/test-support/legacy-classes';
import { toClasses } from '@/test-support/test-helpers';

import * as blockStyles from './ui-block-styles';
import {
  CARD_CLASS,
  PERSONA_CHIP_CLASS,
  PERSONA_ICON_SIZE_CLASS,
  PILL_BASE_CLASS,
  RANK_ROW_SUBTITLE_CLASS,
  RANK_ROW_TITLE_CLASS,
  STAT_CAPTION_CLASS,
  STAT_LABEL_CLASS,
  STAT_VALUE_CLASS,
  WRAPPED_MARK_CLASS,
  getHighlightClass,
  getPersonaIconTileClass,
  getRankRowClass,
  getStatGridStyle,
  getUpvoteBoxClass,
  type THighlightTone,
  type TPersonaIconSize,
  type TStatGridVariant,
} from './ui-block-styles';

const MUTED_TEXT_CLASS = 'text-persona-muted';
const ICON_SIZES: TPersonaIconSize[] = ['sm', 'lg'];
const HIGHLIGHT_TONES: THighlightTone[] = ['persona', 'accent'];
const STAT_GRID_VARIANTS: TStatGridVariant[] = ['boxed', 'caption'];
const TOGGLES = [true, false];
const HIGHLIGHT_INK: Record<THighlightTone, { fill: string; ink: string }> = {
  persona: { fill: 'bg-persona', ink: 'text-persona-on' },
  accent: { fill: 'bg-ph', ink: 'text-ph-ink' },
};

const toStrings = (value: unknown): string[] => {
  if (typeof value === 'string') return [value];
  if (typeof value === 'object' && value !== null) return Object.values(value).flatMap(toStrings);
  return [];
};

const ALL_BLOCK_STYLES = [
  ...Object.values(blockStyles).flatMap(toStrings),
  ...Object.values(PERSONA_ICON_SIZE_CLASS),
  ...TOGGLES.flatMap(isOn => [getUpvoteBoxClass(isOn), getRankRowClass(isOn)]),
  ...ICON_SIZES.map(getPersonaIconTileClass),
  ...HIGHLIGHT_TONES.map(getHighlightClass),
  ...STAT_GRID_VARIANTS.flatMap(variant => toStrings(getStatGridStyle(variant))),
];

test('no block style carries a legacy dark-theme class', () => {
  assert.ok(ALL_BLOCK_STYLES.length > 0);
  for (const styles of ALL_BLOCK_STYLES) {
    assert.deepEqual(findLegacyClasses(styles), [], styles);
  }
});

test('cards use the theme radius and shadow tokens', () => {
  const classes = toClasses(CARD_CLASS);
  assert.ok(classes.includes('rounded-card'));
  assert.ok(classes.includes('shadow-card'));
});

test('stat values truncate and keep digits aligned', () => {
  const classes = toClasses(STAT_VALUE_CLASS);
  assert.ok(classes.includes('truncate'));
  assert.ok(classes.includes('tabular-nums'));
});

test('stat labels, captions and rank subtitles use the muted persona ink', () => {
  for (const style of [STAT_LABEL_CLASS, STAT_CAPTION_CLASS, RANK_ROW_SUBTITLE_CLASS]) {
    assert.ok(toClasses(style).includes(MUTED_TEXT_CLASS), style);
  }
});

test('the two stat grid variants look different and only the boxed one widens long values', () => {
  const boxed = getStatGridStyle('boxed');
  const caption = getStatGridStyle('caption');
  assert.notEqual(boxed.grid, caption.grid);
  assert.notEqual(boxed.item, caption.item);
  assert.ok(boxed.wideItem);
  assert.equal(caption.wideItem, undefined);
  assert.equal(caption.label, STAT_CAPTION_CLASS);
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

test('an active upvote box is a filled persona box with no bare persona text', () => {
  const active = toClasses(getUpvoteBoxClass(true));
  assert.ok(active.includes('border-persona'));
  assert.ok(active.includes('bg-persona'));
  assert.ok(active.includes('text-persona-on'));
  assert.ok(!active.includes('text-persona'));
  assert.ok(!active.includes('bg-white'));
  const idle = toClasses(getUpvoteBoxClass(false));
  assert.ok(idle.includes('bg-white'));
  assert.ok(!idle.includes('border-persona'));
});

test('the persona chip is the shared pill with readable on-colour text', () => {
  const classes = toClasses(PERSONA_CHIP_CLASS);
  for (const name of toClasses(PILL_BASE_CLASS)) assert.ok(classes.includes(name), name);
  assert.ok(classes.includes('bg-persona'));
  assert.ok(classes.includes('text-persona-on'));
});

test('each highlight tone pairs its fill with its readable ink', () => {
  assert.notEqual(getHighlightClass('persona'), getHighlightClass('accent'));
  for (const tone of HIGHLIGHT_TONES) {
    const classes = toClasses(getHighlightClass(tone));
    assert.ok(classes.includes(HIGHLIGHT_INK[tone].fill), tone);
    assert.ok(classes.includes(HIGHLIGHT_INK[tone].ink), tone);
    assert.ok(classes.includes('box-decoration-clone'), tone);
  }
});
