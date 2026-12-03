import { test } from 'node:test';
import assert from 'node:assert/strict';

import { blendHex, getContrastRatio } from './color-contrast';

const MAX_CONTRAST = 21;

test('black on white is 21:1', () => {
  assert.equal(Math.round(getContrastRatio('#FFFFFF', '#000000')), MAX_CONTRAST);
});

test('identical colors are 1:1', () => {
  assert.equal(getContrastRatio('#FFFFFF', '#FFFFFF'), 1);
});

test('argument order does not change the ratio', () => {
  assert.equal(
    getContrastRatio('#15803D', '#FFFFFF'),
    getContrastRatio('#FFFFFF', '#15803D'),
  );
});

test('blendHex rounds half up', () => {
  assert.equal(blendHex('#000000', '#FFFFFF', 0.5), '#808080');
});

test('blendHex alpha 1 returns the foreground and alpha 0 the background', () => {
  assert.equal(blendHex('#ff6154', '#FFFFFF', 1), '#FF6154');
  assert.equal(blendHex('#FF6154', '#abcdef', 0), '#ABCDEF');
});
