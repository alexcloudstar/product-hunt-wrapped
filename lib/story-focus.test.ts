import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  isFocusInsideStoryAfterBlur,
  isOutsideStory,
  shouldRestoreStoryFocus,
} from './story-focus';

test('focus stays inside when it moves to another story control', () => {
  assert.equal(isFocusInsideStoryAfterBlur({ wasInside: true, hasMovedInside: true }), true);
});

test('focus is outside once it moves to something outside the story', () => {
  assert.equal(isFocusInsideStoryAfterBlur({ wasInside: true, hasMovedInside: false }), false);
});

test('a blur with no target keeps the previous answer', () => {
  assert.equal(isFocusInsideStoryAfterBlur({ wasInside: true, hasMovedInside: null }), true);
  assert.equal(isFocusInsideStoryAfterBlur({ wasInside: false, hasMovedInside: null }), false);
});

test('focus is restored only when it was inside the story before', () => {
  assert.equal(shouldRestoreStoryFocus(true), true);
  assert.equal(shouldRestoreStoryFocus(false), false);
});

test('the sign in and profile steps are outside the story', () => {
  assert.equal(isOutsideStory(-2), true);
  assert.equal(isOutsideStory(-1), true);
  assert.equal(isOutsideStory(0), false);
  assert.equal(isOutsideStory(5), false);
});
