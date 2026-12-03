import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  FINAL_CARD_WIDTH_CLASS,
  FINAL_CARD_ACTIONS_CLASS,
  getFinalCardButtonClass,
} from './final-card-styles';

test('the action row is exactly as wide as the card', () => {
  assert.ok(FINAL_CARD_ACTIONS_CLASS.split(' ').includes(FINAL_CARD_WIDTH_CLASS));
  assert.ok(!FINAL_CARD_ACTIONS_CLASS.split(' ').includes('w-full'));
});

const MAX_CARD_WIDTH_PX = 320;
const CAPPED_WIDTH_PATTERN = /^w-\[min\((\d+)px,100%\)\]$/;

test('the card width is capped at 320px and never overflows its container', () => {
  const match = CAPPED_WIDTH_PATTERN.exec(FINAL_CARD_WIDTH_CLASS);
  assert.ok(match, FINAL_CARD_WIDTH_CLASS);
  assert.ok(Number(match[1]) <= MAX_CARD_WIDTH_PX);
});

test('buttons use the compact size', () => {
  for (const variant of ['primary', 'secondary'] as const) {
    const classes = getFinalCardButtonClass(variant).split(' ');
    assert.ok(classes.includes('text-sm'));
    assert.ok(classes.includes('rounded-xl'));
    assert.ok(!classes.includes('rounded-2xl'));
    assert.ok(!classes.includes('px-6'));
  }
});

test('variants differ only in colour', () => {
  assert.ok(getFinalCardButtonClass('primary').includes('bg-[#FF6154]'));
  assert.ok(getFinalCardButtonClass('secondary').includes('bg-white'));
});
