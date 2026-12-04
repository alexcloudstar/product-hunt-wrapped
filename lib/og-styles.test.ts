import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  OG_COMPARE_COLUMN_STYLE,
  OG_COMPARE_STAT_BOX_STYLE,
  OG_FONT_STYLE,
  OG_LARGE_RADIUS_STYLE,
  OG_MUTED_TEXT_COLOR,
  OG_WIDE_END_MARGIN_STYLE,
  OG_WIDE_PADDING_STYLE,
} from './og-styles';

test('font styles keep the exact pixel sizes of the old arbitrary text classes', () => {
  const sizes = Object.values(OG_FONT_STYLE).map(style => style.fontSize);
  assert.deepEqual(sizes, [18, 20, 22, 28, 36, 40, 44, 60, 80, 84, 180]);
});

test('uppercase labels carry em-based tracking that follows their own font size', () => {
  assert.equal(OG_FONT_STYLE.caption.letterSpacing, '0.05em');
  assert.equal(OG_FONT_STYLE.detail.letterSpacing, '0.05em');
  assert.equal(OG_FONT_STYLE.eyebrow.letterSpacing, '0.1em');
});

test('the year uses a line height of 1 so it matches leading-none', () => {
  assert.equal(OG_FONT_STYLE.year.lineHeight, 1);
});

test('wide padding and end margin both use 72px', () => {
  assert.deepEqual(OG_WIDE_PADDING_STYLE, { paddingLeft: 72, paddingRight: 72 });
  assert.deepEqual(OG_WIDE_END_MARGIN_STYLE, { marginRight: 72 });
});

test('radius and compare box sizes match the old arbitrary classes', () => {
  assert.deepEqual(OG_LARGE_RADIUS_STYLE, { borderRadius: 32 });
  assert.deepEqual(OG_COMPARE_COLUMN_STYLE, { width: 490, borderRadius: 32 });
  assert.deepEqual(OG_COMPARE_STAT_BOX_STYLE, { width: 200, borderRadius: 20 });
});

test('muted text colour stays #8c8c8c', () => {
  assert.equal(OG_MUTED_TEXT_COLOR, '#8c8c8c');
});
