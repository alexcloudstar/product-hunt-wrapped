import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  FINAL_CARD_ACTIONS_CLASS,
  FINAL_CARD_WIDTH_CLASS,
  PERSONA_TITLE_CLASS,
  SHARE_CHIP_CLASS,
  SHARE_CHIP_ROW_CLASS,
  START_OVER_CLASS,
  getFinalCardButtonClass,
} from './final-card-styles';

const MAX_CARD_WIDTH_PX = 320;
const CAPPED_WIDTH_PATTERN = /^w-\[min\((\d+)px,100%\)\]$/;
const OLD_BUTTON_CLASSES = ['min-h-11', 'h-11', 'py-5', 'text-lg', 'text-sm', 'shadow-xl'];
const FULL_WIDTH_CLASSES = ['w-full', 'flex-1', 'flex-auto'];
const FINAL_CARD_VARIANTS = ['primary', 'accent', 'secondary'] as const;

const toClasses = (value: string): string[] => value.split(' ');

test('the action row is exactly as wide as the card', () => {
  const classes = toClasses(FINAL_CARD_ACTIONS_CLASS);
  assert.ok(classes.includes(FINAL_CARD_WIDTH_CLASS));
  assert.ok(!classes.includes('w-full'));
});

test('the card width is capped at 320px and never overflows its container', () => {
  const match = CAPPED_WIDTH_PATTERN.exec(FINAL_CARD_WIDTH_CLASS);
  assert.ok(match, FINAL_CARD_WIDTH_CLASS);
  assert.ok(Number(match[1]) <= MAX_CARD_WIDTH_PX);
});

test('the two main actions share the row at the shared 40px and 36px button sizes', () => {
  for (const variant of FINAL_CARD_VARIANTS) {
    const classes = toClasses(getFinalCardButtonClass(variant));
    assert.ok(classes.includes('h-10'));
    assert.ok(classes.includes('lg:h-9'));
    assert.ok(classes.includes('text-[13px]'));
    assert.ok(classes.includes('flex-1'));
    assert.ok(classes.includes('whitespace-nowrap'));
    for (const oldClass of OLD_BUTTON_CLASSES) {
      assert.ok(!classes.includes(oldClass), oldClass);
    }
  }
});

test('share image is the accent colour and save is the primary colour', () => {
  assert.ok(toClasses(getFinalCardButtonClass('accent')).includes('bg-[#FF6154]'));
  assert.ok(toClasses(getFinalCardButtonClass('primary')).includes('bg-white'));
});

test('the action row can wrap instead of overflowing on the narrowest phones', () => {
  assert.ok(toClasses(FINAL_CARD_ACTIONS_CLASS).includes('flex-wrap'));
});

test('share links are 32px content-sized chips in a centred wrapping row', () => {
  const chipClasses = toClasses(SHARE_CHIP_CLASS);
  assert.ok(chipClasses.includes('h-8'));
  assert.ok(chipClasses.includes('whitespace-nowrap'));
  for (const oldClass of [...OLD_BUTTON_CLASSES, ...FULL_WIDTH_CLASSES]) {
    assert.ok(!chipClasses.includes(oldClass), oldClass);
  }
  const rowClasses = toClasses(SHARE_CHIP_ROW_CLASS);
  assert.ok(rowClasses.includes('flex-wrap'));
  assert.ok(rowClasses.includes('justify-center'));
});

test('start over is a content-sized secondary button, not a full-width bar', () => {
  const classes = toClasses(START_OVER_CLASS);
  assert.ok(classes.includes('h-10'));
  assert.ok(classes.includes('lg:h-9'));
  assert.ok(classes.includes('bg-white/8'));
  for (const fullWidthClass of FULL_WIDTH_CLASSES) {
    assert.ok(!classes.includes(fullWidthClass), fullWidthClass);
  }
});

const PERSONA_TITLE_MIN_REM_PATTERN = /^text-\[clamp\(([\d.]+)rem,/;
const LONGEST_FIRST_LINE_EM = 9.2;
const NARROWEST_VIEWPORT_PX = 320;
const SLIDE_SIDE_PADDING_PX = 48;
const ROOT_FONT_SIZE_PX = 16;
const VIEWPORT_WIDTH_PERCENT = 100;
const PERSONA_TITLE_VW_PATTERN = /,([\d.]+)vw,/;

test('the persona title keeps "The Conversation" on one line at 320px wide', () => {
  const titleClass = toClasses(PERSONA_TITLE_CLASS).find((value) =>
    PERSONA_TITLE_MIN_REM_PATTERN.test(value)
  );
  assert.ok(titleClass, PERSONA_TITLE_CLASS);
  const minRem = Number(PERSONA_TITLE_MIN_REM_PATTERN.exec(titleClass)?.[1]);
  const fluidVw = Number(PERSONA_TITLE_VW_PATTERN.exec(titleClass)?.[1]);
  const fontSizePx = Math.max(
    minRem * ROOT_FONT_SIZE_PX,
    (fluidVw * NARROWEST_VIEWPORT_PX) / VIEWPORT_WIDTH_PERCENT
  );
  const availableWidthPx = NARROWEST_VIEWPORT_PX - SLIDE_SIDE_PADDING_PX;
  assert.ok(fontSizePx * LONGEST_FIRST_LINE_EM <= availableWidthPx, String(fontSizePx));
});
