import { test } from 'node:test';
import assert from 'node:assert/strict';

import { findLegacyClasses } from '@/test-support/legacy-classes';
import { toClasses } from '@/test-support/test-helpers';

import {
  ERROR_COLOR_CLASS,
  FOCUS_RING_CLASS,
  ICON_SIZE_PX,
  SHOW_ON_FOCUS_CLASS,
  TEXT_LINK_CLASS,
  getButtonClass,
  getChipClass,
} from './ui-styles';

const BUTTON_VARIANTS = ['primary', 'accent', 'secondary'] as const;
const OVERSIZED_CLASSES = ['min-h-11', 'h-11', 'py-5', 'text-lg'];

const MUTED_TEXT_CLASS = 'text-persona-muted';
const LIGHT_REDS = ['text-red-400', 'text-red-500', 'text-red-600'];

const ALL_STYLE_STRINGS = [
  FOCUS_RING_CLASS,
  SHOW_ON_FOCUS_CLASS,
  TEXT_LINK_CLASS,
  ...BUTTON_VARIANTS.map(variant => getButtonClass(variant)),
  getChipClass(true),
  getChipClass(false),
];

test('buttons are 40px on phones and 36px from lg up', () => {
  for (const variant of BUTTON_VARIANTS) {
    const classes = toClasses(getButtonClass(variant));
    assert.ok(classes.includes('h-10'));
    assert.ok(classes.includes('lg:h-9'));
  }
});

test('buttons and chips never use the old oversized classes', () => {
  const all = [
    ...BUTTON_VARIANTS.map(variant => getButtonClass(variant)),
    getChipClass(true),
    getChipClass(false),
    TEXT_LINK_CLASS,
  ].flatMap(toClasses);
  for (const oversized of OVERSIZED_CLASSES) {
    assert.ok(!all.includes(oversized), oversized);
  }
});

test('no shared style carries a legacy dark-theme class', () => {
  for (const styles of ALL_STYLE_STRINGS) {
    assert.deepEqual(findLegacyClasses(styles), [], styles);
  }
});

test('button variants differ only by colour', () => {
  const [primary, accent, secondary] = BUTTON_VARIANTS.map(variant => getButtonClass(variant));
  assert.notEqual(primary, accent);
  assert.notEqual(primary, secondary);
  assert.ok(toClasses(primary).includes('bg-persona'));
  assert.ok(toClasses(primary).includes('text-persona-on'));
  assert.ok(toClasses(accent).includes('bg-ph'));
  assert.ok(toClasses(accent).includes('text-ph-ink'));
});

test('every shared control shows a visible focus ring', () => {
  assert.ok(toClasses(FOCUS_RING_CLASS).includes('focus-visible:outline-persona-ink'));
  assert.ok(!toClasses(FOCUS_RING_CLASS).includes('focus-visible:outline-persona'));
  const focusClasses = toClasses(FOCUS_RING_CLASS);
  assert.ok(focusClasses.length > 0);
  const controls = [
    ...BUTTON_VARIANTS.map(variant => getButtonClass(variant)),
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

test('text links rest in the muted ink and darken to full ink on hover', () => {
  const classes = toClasses(TEXT_LINK_CLASS);
  assert.ok(classes.includes(MUTED_TEXT_CLASS));
  assert.ok(classes.includes('hover:text-persona-ink'));
});

test('chips are 32px and show the selected state', () => {
  const selected = toClasses(getChipClass(true));
  const idle = toClasses(getChipClass(false));
  assert.ok(idle.includes('h-8'));
  assert.ok(selected.includes('bg-persona'));
  assert.ok(selected.includes('text-persona-on'));
  assert.ok(idle.includes('bg-white'));
  assert.ok(idle.includes(MUTED_TEXT_CLASS));
  assert.ok(!idle.includes('bg-persona'));
});

test('filled buttons darken on hover and keep the fill opaque', () => {
  for (const variant of ['primary', 'accent'] as const) {
    const classes = toClasses(getButtonClass(variant));
    assert.ok(classes.includes('hover:brightness-95'), variant);
    assert.deepEqual(
      classes.filter(className => /^hover:bg-(persona|ph)\//.test(className)),
      [],
      variant,
    );
  }
});

test('error text uses a red dark enough to read on the light surfaces', () => {
  assert.ok(ERROR_COLOR_CLASS.startsWith('text-red-'));
  assert.ok(!LIGHT_REDS.includes(ERROR_COLOR_CLASS));
});

test('icon sizes step up from extra small to large', () => {
  const { xs, sm, md, lg } = ICON_SIZE_PX;
  assert.ok(xs < sm && sm < md && md < lg);
});
