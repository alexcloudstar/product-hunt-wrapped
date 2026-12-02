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

test('the card width never exceeds 320px', () => {
  assert.equal(FINAL_CARD_WIDTH_CLASS, 'w-[min(320px,100%)]');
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
