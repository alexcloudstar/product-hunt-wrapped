import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  FOCUS_RING_CLASS,
  NUMBER_INPUT_CLASS,
  SHOW_ON_FOCUS_CLASS,
  TEXT_LINK_CLASS,
  getButtonClass,
  getChipClass,
} from './ui-styles';

const BUTTON_VARIANTS = ['primary', 'accent', 'secondary'] as const;
const OVERSIZED_CLASSES = ['min-h-11', 'h-11', 'py-5', 'text-lg'];
const LOW_CONTRAST_TEXT_CLASSES = [
  'text-white/20',
  'text-white/25',
  'text-white/30',
  'text-white/35',
  'text-white/40',
];

const toClasses = (value: string): string[] => value.split(' ');

test('buttons are 40px on phones and 36px from lg up', () => {
  for (const variant of BUTTON_VARIANTS) {
    const classes = toClasses(getButtonClass(variant));
    assert.ok(classes.includes('h-10'));
    assert.ok(classes.includes('lg:h-9'));
  }
});

test('buttons and chips never use the old oversized classes', () => {
  const all = [
    ...BUTTON_VARIANTS.map((variant) => getButtonClass(variant)),
    getChipClass(true),
    getChipClass(false),
    TEXT_LINK_CLASS,
  ].flatMap(toClasses);
  for (const oversized of OVERSIZED_CLASSES) {
    assert.ok(!all.includes(oversized), oversized);
  }
});

test('button variants differ only by colour', () => {
  const [primary, accent, secondary] = BUTTON_VARIANTS.map((variant) => getButtonClass(variant));
  assert.notEqual(primary, accent);
  assert.notEqual(primary, secondary);
  assert.ok(toClasses(primary).includes('bg-white'));
  assert.ok(toClasses(accent).includes('bg-ph'));
});

test('every shared control shows a visible focus ring', () => {
  const focusClasses = toClasses(FOCUS_RING_CLASS);
  assert.ok(focusClasses.length > 0);
  const controls = [
    ...BUTTON_VARIANTS.map((variant) => getButtonClass(variant)),
    getChipClass(true),
    getChipClass(false),
    TEXT_LINK_CLASS,
  ];
  for (const control of controls) {
    const classes = toClasses(control);
    for (const focusClass of focusClasses) {
      assert.ok(classes.includes(focusClass), focusClass);
    }
  }
});

test('text links keep enough contrast on black', () => {
  const classes = toClasses(TEXT_LINK_CLASS);
  for (const lowContrast of LOW_CONTRAST_TEXT_CLASSES) {
    assert.ok(!classes.includes(lowContrast), lowContrast);
  }
});

test('number inputs match the button height, show a focus ring and keep contrast', () => {
  const classes = toClasses(NUMBER_INPUT_CLASS);
  assert.ok(classes.includes('h-10'));
  assert.ok(classes.includes('lg:h-9'));
  for (const focusClass of toClasses(FOCUS_RING_CLASS)) {
    assert.ok(classes.includes(focusClass), focusClass);
  }
  for (const lowContrast of LOW_CONTRAST_TEXT_CLASSES) {
    assert.ok(!classes.includes(lowContrast), lowContrast);
  }
});

test('show-on-focus controls stay hidden until a keyboard user reaches them', () => {
  const classes = toClasses(SHOW_ON_FOCUS_CLASS);
  assert.ok(classes.includes('sr-only'));
  assert.ok(classes.includes('focus-within:not-sr-only'));
});

test('chips are 32px and show the selected state', () => {
  assert.ok(toClasses(getChipClass(false)).includes('h-8'));
  assert.ok(toClasses(getChipClass(true)).includes('bg-white'));
  assert.ok(!toClasses(getChipClass(false)).includes('bg-white'));
});
