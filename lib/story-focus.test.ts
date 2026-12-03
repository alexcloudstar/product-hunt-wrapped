import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  getFocusInsideStoryAfterBlur,
  isOutsideStory,
  shouldRestoreStoryFocus,
} from './story-focus';

test('focus stays inside when it moves to another story control', () => {
  assert.equal(getFocusInsideStoryAfterBlur({ wasInside: true, movedInside: true }), true);
});

test('focus is outside once it moves to something outside the story', () => {
  assert.equal(getFocusInsideStoryAfterBlur({ wasInside: true, movedInside: false }), false);
});

test('a blur with no target keeps the previous answer', () => {
  assert.equal(getFocusInsideStoryAfterBlur({ wasInside: true, movedInside: null }), true);
  assert.equal(getFocusInsideStoryAfterBlur({ wasInside: false, movedInside: null }), false);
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
