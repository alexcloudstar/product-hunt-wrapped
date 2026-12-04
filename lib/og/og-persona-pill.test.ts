import { test } from 'node:test';
import assert from 'node:assert/strict';

import { PERSONA_PILL_LONG_NAME_LENGTH, getPersonaPillFontSize } from './og-persona-pill';

const LONGEST_PERSONA_NAME = 'The Conversation Starter';
const SHORT_PERSONA_NAME = 'The Blitzscaler';
const LARGE_FONT_SIZE = 76;
const SMALL_FONT_SIZE = 60;

test('short persona names keep the full font size', () => {
  assert.equal(
    getPersonaPillFontSize(SHORT_PERSONA_NAME, LARGE_FONT_SIZE, SMALL_FONT_SIZE),
    LARGE_FONT_SIZE,
  );
});

test('a name at the threshold keeps the full font size', () => {
  const name = 'x'.repeat(PERSONA_PILL_LONG_NAME_LENGTH);
  assert.equal(getPersonaPillFontSize(name, LARGE_FONT_SIZE, SMALL_FONT_SIZE), LARGE_FONT_SIZE);
});

test('the longest persona name gets the smaller font size', () => {
  assert.ok(LONGEST_PERSONA_NAME.length > PERSONA_PILL_LONG_NAME_LENGTH);
  assert.equal(
    getPersonaPillFontSize(LONGEST_PERSONA_NAME, LARGE_FONT_SIZE, SMALL_FONT_SIZE),
    SMALL_FONT_SIZE,
  );
});
