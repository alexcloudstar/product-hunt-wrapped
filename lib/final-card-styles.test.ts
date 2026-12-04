import { test } from 'node:test';
import assert from 'node:assert/strict';

import * as finalCardStyles from './final-card-styles';
import {
  FINAL_CARD_ACTIONS_CLASS,
  FINAL_CARD_CONTROLS_CLASS,
  FINAL_CARD_FOOTER_GAP_CLASS,
  FINAL_CARD_LEAD_VARIANT,
  FINAL_CARD_NAV_CLASS,
  FINAL_CARD_SECTION_GAP_CLASS,
  FINAL_CARD_SUPPORT_VARIANT,
  FINAL_CARD_WIDTH_CLASS,
  SHARE_CARD_BODY_CLASS,
  SHARE_CARD_FOOTER_CLASS,
  SHARE_CARD_FRAME_CLASS,
  SHARE_CARD_LINK_CLASS,
  SHARE_CARD_MUTED_CLASS,
  SHARE_CHIP_CLASS,
  SHARE_CHIP_ROW_CLASS,
  getFinalCardButtonClass,
} from './final-card-styles';
import { findLegacyClasses } from './legacy-classes';
import type { ButtonVariant } from './ui-styles';

const CAPPED_WIDTH_TOKEN = 'w-final-card';
const OLD_BUTTON_CLASSES = ['min-h-11', 'h-11', 'py-5', 'text-lg', 'text-sm', 'shadow-xl'];
const FINAL_CARD_VARIANTS = ['primary', 'accent', 'secondary'] as const;

const toClasses = (value: string): string[] => value.split(' ');

test('the controls column is as wide as the card and inset to the same edge as the visible card', () => {
  const controls = toClasses(FINAL_CARD_CONTROLS_CLASS);
  const frame = toClasses(SHARE_CARD_FRAME_CLASS);
  assert.ok(controls.includes(FINAL_CARD_WIDTH_CLASS));
  assert.ok(controls.includes('flex-col'));
  assert.ok(controls.includes('px-4'));
  assert.ok(frame.includes('p-4'));
});

test('no row sets its own width, so every row fills the controls column', () => {
  for (const rowClass of [FINAL_CARD_ACTIONS_CLASS, FINAL_CARD_NAV_CLASS, SHARE_CHIP_ROW_CLASS]) {
    assert.ok(!toClasses(rowClass).includes(FINAL_CARD_WIDTH_CLASS), rowClass);
  }
});

test('the card width is capped at 320px and never overflows its container', () => {
  assert.equal(FINAL_CARD_WIDTH_CLASS, CAPPED_WIDTH_TOKEN);
});

test('the two main actions share the row at the shared 40px and 36px button sizes', () => {
  for (const variant of FINAL_CARD_VARIANTS) {
    const classes = toClasses(getFinalCardButtonClass(variant));
    assert.ok(classes.includes('h-10'));
    assert.ok(classes.includes('lg:h-9'));
    assert.ok(classes.includes('text-control'));
    assert.ok(classes.includes('flex-1'));
    assert.ok(classes.includes('whitespace-nowrap'));
    for (const oldClass of OLD_BUTTON_CLASSES) {
      assert.ok(!classes.includes(oldClass), oldClass);
    }
  }
});

test('the lead share action fills with the persona colour and the other one stays white', () => {
  const leadClasses = toClasses(getFinalCardButtonClass(FINAL_CARD_LEAD_VARIANT));
  assert.ok(leadClasses.includes('bg-persona'));
  assert.ok(leadClasses.includes('text-persona-on'));
  assert.ok(toClasses(getFinalCardButtonClass(FINAL_CARD_SUPPORT_VARIANT)).includes('bg-white'));
});

test('no final card action uses the fixed brand orange after the reveal', () => {
  for (const variant of [FINAL_CARD_LEAD_VARIANT, FINAL_CARD_SUPPORT_VARIANT]) {
    assert.ok(!toClasses(getFinalCardButtonClass(variant)).includes('bg-ph'), variant);
  }
});

test('the share card frame paints a solid persona tint so the exported image is never transparent', () => {
  const classes = toClasses(SHARE_CARD_FRAME_CLASS);
  assert.ok(classes.includes('bg-persona-tint'));
  assert.ok(classes.includes(FINAL_CARD_WIDTH_CLASS));
  assert.ok(!classes.some((value) => value.startsWith('rounded')));
});

test('the share card inner card is padded and its secondary text uses the persona ink', () => {
  assert.ok(toClasses(SHARE_CARD_BODY_CLASS).some((value) => value.startsWith('p-')));
  assert.ok(toClasses(SHARE_CARD_MUTED_CLASS).includes('text-persona-ink/70'));
});

const STYLE_FUNCTION_VARIANTS: ButtonVariant[] = ['primary', 'accent', 'secondary'];

const flattenStyles = (exported: unknown): string[] => {
  if (typeof exported === 'string') return [exported];
  if (typeof exported === 'function') {
    return STYLE_FUNCTION_VARIANTS.map((variant) => getFinalCardButtonClass(variant));
  }
  return [];
};

test('no final card style carries a legacy dark-theme class', () => {
  const styles = Object.values(finalCardStyles).flatMap(flattenStyles);
  assert.ok(styles.length >= Object.keys(finalCardStyles).length);
  for (const style of styles) {
    assert.deepEqual(findLegacyClasses(style), [], style);
  }
});

test('the action row can wrap instead of overflowing on the narrowest phones', () => {
  assert.ok(toClasses(FINAL_CARD_ACTIONS_CLASS).includes('flex-wrap'));
});

test('share links are 32px chips that share one full-width wrapping row', () => {
  const chipClasses = toClasses(SHARE_CHIP_CLASS);
  assert.ok(chipClasses.includes('h-8'));
  assert.ok(chipClasses.includes('whitespace-nowrap'));
  assert.ok(chipClasses.includes('flex-1'));
  for (const oldClass of [...OLD_BUTTON_CLASSES, 'w-full', 'flex-auto']) {
    assert.ok(!chipClasses.includes(oldClass), oldClass);
  }
  const rowClasses = toClasses(SHARE_CHIP_ROW_CLASS);
  assert.ok(rowClasses.includes('flex-wrap'));
  assert.ok(rowClasses.includes('w-full'));
  assert.ok(!rowClasses.includes('justify-center'));
});

test('the share card footer wraps and the link breaks instead of truncating', () => {
  const footer = toClasses(SHARE_CARD_FOOTER_CLASS);
  assert.ok(footer.includes('flex-wrap'));
  const link = toClasses(SHARE_CARD_LINK_CLASS);
  assert.ok(link.includes('break-all'));
  assert.ok(link.includes('min-w-0'));
  assert.ok(!link.includes('truncate'));
});

test('the profile and leaderboard buttons share one wrapping row', () => {
  const classes = toClasses(FINAL_CARD_NAV_CLASS);
  assert.ok(classes.includes('flex'));
  assert.ok(classes.includes('flex-wrap'));
  assert.ok(classes.includes('gap-3'));
  assert.ok(!classes.includes('w-full'));
});

test('the secondary nav buttons match the control heights of the share row', () => {
  const classes = toClasses(getFinalCardButtonClass('secondary'));
  assert.ok(classes.includes('h-10'));
  assert.ok(classes.includes('lg:h-9'));
  assert.ok(classes.includes('bg-white'));
  assert.ok(classes.includes('flex-1'));
});

test('the share card, button rows, chips and footer links have room to breathe', () => {
  const actionClasses = toClasses(FINAL_CARD_ACTIONS_CLASS);
  assert.ok(actionClasses.includes('gap-3'));
  assert.ok(actionClasses.includes('mt-card-actions'));
  assert.ok(toClasses(FINAL_CARD_NAV_CLASS).includes(FINAL_CARD_SECTION_GAP_CLASS));
  assert.equal(FINAL_CARD_SECTION_GAP_CLASS, 'mt-3');
  assert.equal(FINAL_CARD_FOOTER_GAP_CLASS, 'mt-2');
  assert.ok(toClasses(SHARE_CHIP_ROW_CLASS).includes('gap-2'));
});
