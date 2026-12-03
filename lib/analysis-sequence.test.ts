import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  ANALYSIS_LINES,
  INITIAL_ANALYSIS_TEXT,
  canGoBack,
  getAnalysisSchedule,
  getForwardAction,
} from './analysis-sequence';
import { SLIDE } from './story-state';

test('schedules every analysis line once, in order, starting right away', () => {
  const { lines } = getAnalysisSchedule();
  assert.deepEqual(
    lines.map((line) => line.text),
    ANALYSIS_LINES
  );
  assert.equal(lines[0].atMs, 0);
  for (let i = 1; i < lines.length; i += 1) {
    assert.ok(lines[i].atMs > lines[i - 1].atMs);
  }
});

test('reveals the persona only after the last line has been shown', () => {
  const { lines, revealAtMs } = getAnalysisSchedule();
  assert.ok(revealAtMs > lines[lines.length - 1].atMs);
});

test('the initial text is not one of the scheduled lines', () => {
  assert.ok(!ANALYSIS_LINES.includes(INITIAL_ANALYSIS_TEXT));
});

test('going forward from the persona trigger starts the analysis', () => {
  assert.equal(
    getForwardAction({ slideType: SLIDE.personaTrigger, isAnalyzing: false }),
    'analyze'
  );
});

test('going forward from any other slide moves to the next slide', () => {
  assert.equal(getForwardAction({ slideType: SLIDE.summary, isAnalyzing: false }), 'next');
  assert.equal(getForwardAction({ slideType: SLIDE.final, isAnalyzing: false }), 'next');
});

test('taps and keys during the analysis are ignored', () => {
  assert.equal(
    getForwardAction({ slideType: SLIDE.personaTrigger, isAnalyzing: true }),
    'none'
  );
  assert.equal(getForwardAction({ slideType: SLIDE.summary, isAnalyzing: true }), 'none');
  assert.equal(canGoBack({ step: 3, isAnalyzing: true }), false);
});

test('going back works from any slide but the first', () => {
  assert.equal(canGoBack({ step: 0, isAnalyzing: false }), false);
  assert.equal(canGoBack({ step: 1, isAnalyzing: false }), true);
});
