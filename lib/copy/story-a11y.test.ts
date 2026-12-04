import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  STORY_NAV_LABELS,
  getSlidePositionLabel,
  getStoryLabel,
  isFirstSlide,
  isLastSlide,
} from './story-a11y';

test('labels the story with its year', () => {
  assert.equal(getStoryLabel(2026), 'Your 2026 wrap');
});

test('slide position is one-based and counts every slide', () => {
  assert.equal(getSlidePositionLabel(0, 9), 'Slide 1 of 10');
  assert.equal(getSlidePositionLabel(9, 9), 'Slide 10 of 10');
});

test('nav buttons have plain labels', () => {
  assert.equal(STORY_NAV_LABELS.previous, 'Previous slide');
  assert.equal(STORY_NAV_LABELS.next, 'Next slide');
});

test('knows the first and last slide', () => {
  assert.equal(isFirstSlide(0), true);
  assert.equal(isFirstSlide(1), false);
  assert.equal(isLastSlide(9, 9), true);
  assert.equal(isLastSlide(8, 9), false);
});
