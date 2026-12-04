import { test } from 'node:test';
import assert from 'node:assert/strict';

import { toClasses } from '@/test-support/test-helpers';

import { AVATAR_IMAGE_CLASS, AVATAR_PLACEHOLDER_CLASS, AVATAR_SIZE_STYLES } from './avatar-styles';

const PX_PER_SPACING_STEP = 4;
const SIZE_CLASS_PATTERN = /(?:^|:)size-(\d+)$/;

const getLargestRenderedPx = (className: string): number =>
  Math.max(
    ...toClasses(className).map(name => {
      const match = name.match(SIZE_CLASS_PATTERN);
      return match ? Number(match[1]) * PX_PER_SPACING_STEP : 0;
    }),
  );

test('each avatar size requests exactly the largest size it renders at', () => {
  for (const [size, style] of Object.entries(AVATAR_SIZE_STYLES)) {
    assert.equal(style.px, getLargestRenderedPx(style.className), size);
  }
});

test('avatar sizes grow from small to extra large', () => {
  const { sm, md, lg, xl } = AVATAR_SIZE_STYLES;
  assert.ok(sm.px < md.px && md.px < lg.px && lg.px < xl.px);
});

test('an avatar photo is cropped to fill its circle instead of stretched', () => {
  const classes = toClasses(AVATAR_IMAGE_CLASS);
  assert.ok(classes.includes('rounded-full'));
  assert.ok(classes.includes('object-cover'));
});

test('a missing avatar is a visible persona-coloured circle on the tinted page', () => {
  const classes = toClasses(AVATAR_PLACEHOLDER_CLASS);
  assert.ok(classes.includes('rounded-full'));
  assert.ok(classes.some(value => value.startsWith('bg-persona')));
  assert.ok(!classes.includes('bg-persona-tint'));
});
