import { test } from 'node:test';
import assert from 'node:assert/strict';

import { findLegacyClasses } from '@/test-support/legacy-classes';
import { SLIDE } from '@/lib/story-state';
import { toClasses } from '@/test-support/test-helpers';

import * as storyStyles from './story-styles';
import {
  PAGE_KICKER_CLASS,
  REVEAL_FLOOD_CIRCLE_CLASS,
  REVEAL_FLOOD_LAYER_CLASS,
  SLIDE_KICKER_CLASS,
  SOLID_PILL_CLASS,
  STORY_PROGRESS_BAND_CLASS,
  STORY_SCROLL_AREA_CLASS,
  STORY_TREND_TEXT_CLASS,
  getLaunchInitial,
  getSlideSurface,
  getSlideSurfaceClass,
  getStoryPersonaKey,
  type TSlideSurface,
} from './story-styles';
import { PILL_BASE_CLASS } from './ui-block-styles';
import { ERROR_COLOR_CLASS } from './ui-styles';

const SURFACES: TSlideSurface[] = ['headline', 'page', 'persona'];

const STORY_SLIDES = [
  SLIDE.summary,
  SLIDE.age,
  `${SLIDE.productPrefix}0`,
  SLIDE.votes,
  SLIDE.personaTrigger,
  SLIDE.personaReveal,
  SLIDE.final,
];
const REVEAL_STEP = STORY_SLIDES.indexOf(SLIDE.personaReveal);
const FINAL_STEP = STORY_SLIDES.indexOf(SLIDE.final);
const TRIGGER_STEP = STORY_SLIDES.indexOf(SLIDE.personaTrigger);

const collectStrings = (exported: unknown): string[] => {
  if (typeof exported === 'string') return [exported];
  if (typeof exported === 'object' && exported !== null) {
    return Object.values(exported).flatMap(collectStrings);
  }
  return [];
};

test('every surface class is free of legacy dark classes', () => {
  for (const surface of SURFACES) {
    assert.deepEqual(findLegacyClasses(getSlideSurfaceClass(surface)), [], surface);
  }
});

test('the three surfaces look different', () => {
  const classes = new Set(SURFACES.map(getSlideSurfaceClass));
  assert.equal(classes.size, SURFACES.length);
});

test('headline slides are the full persona fill with on-colour text', () => {
  const classes = toClasses(getSlideSurfaceClass('headline'));
  assert.ok(classes.includes('bg-persona'));
  assert.ok(classes.includes('text-persona-on'));
});

test('page slides sit on the persona tint', () => {
  assert.ok(toClasses(getSlideSurfaceClass('page')).includes('bg-persona-tint'));
});

test('persona reveal text sits on its own persona fill, never on brand orange', () => {
  const classes = toClasses(getSlideSurfaceClass('persona'));
  assert.ok(classes.includes('bg-persona'));
  assert.ok(classes.includes('text-persona-on'));
  assert.ok(!classes.includes('bg-ph'));
});

test('the flood starts from brand orange and fills with the persona colour', () => {
  assert.ok(toClasses(REVEAL_FLOOD_LAYER_CLASS).includes('bg-ph'));
  assert.ok(toClasses(REVEAL_FLOOD_CIRCLE_CLASS).includes('bg-persona'));
});

test('the reveal slide gets the persona surface', () => {
  assert.equal(getSlideSurface(SLIDE.personaReveal), 'persona');
});

test('stat slides alternate headline and page surfaces', () => {
  assert.equal(getSlideSurface(SLIDE.summary), 'headline');
  assert.equal(getSlideSurface(SLIDE.age), 'page');
  assert.equal(getSlideSurface(SLIDE.support), 'headline');
  assert.equal(getSlideSurface(`${SLIDE.productPrefix}1`), 'page');
  assert.equal(getSlideSurface(SLIDE.hunter), 'headline');
  assert.equal(getSlideSurface(SLIDE.niche), 'page');
  assert.equal(getSlideSurface(SLIDE.rhythm), 'headline');
  assert.equal(getSlideSurface(SLIDE.rank), 'page');
  assert.equal(getSlideSurface(SLIDE.votes), 'headline');
  assert.equal(getSlideSurface(SLIDE.compare), 'page');
});

test('the reveal trigger is a brand orange headline slide', () => {
  assert.equal(getSlideSurface(SLIDE.personaTrigger), 'headline');
});

test('goal recap and final slides are light pages', () => {
  assert.equal(getSlideSurface(SLIDE.goalRecap), 'page');
  assert.equal(getSlideSurface(SLIDE.final), 'page');
});

test('slides before the reveal stay on the brand theme', () => {
  for (let step = 0; step <= TRIGGER_STEP; step += 1) {
    assert.equal(
      getStoryPersonaKey({ slides: STORY_SLIDES, step, personaKey: 'GLOBAL' }),
      null,
      String(step),
    );
  }
});

test('the reveal and every slide after it take the persona', () => {
  for (const step of [REVEAL_STEP, FINAL_STEP]) {
    assert.equal(
      getStoryPersonaKey({ slides: STORY_SLIDES, step, personaKey: 'GLOBAL' }),
      'GLOBAL',
    );
  }
});

test('a story without a reveal slide never takes the persona', () => {
  assert.equal(getStoryPersonaKey({ slides: [], step: 0, personaKey: 'GLOBAL' }), null);
});

test('launch logos show the first character of the launch name', () => {
  assert.equal(getLaunchInitial('rook'), 'r');
  assert.equal(getLaunchInitial(''), '');
});

test('the progress band sits in the flow above the scroll area, never over it', () => {
  const band = toClasses(STORY_PROGRESS_BAND_CLASS);
  assert.ok(band.includes('shrink-0'));
  assert.ok(!band.includes('absolute'));
  assert.ok(!band.some(name => name.startsWith('bg-')));
});

test('the scroll area starts below the band with no top padding of its own', () => {
  const area = toClasses(STORY_SCROLL_AREA_CLASS);
  assert.ok(area.includes('overflow-y-auto'));
  assert.ok(area.includes('flex-1'));
  assert.ok(!area.some(name => /^(pt|py|p)-/.test(name)));
});

test('every exported story style string is free of legacy classes', () => {
  const strings = Object.values(storyStyles).flatMap(collectStrings);
  assert.ok(strings.length > 0);
  for (const value of strings) assert.deepEqual(findLegacyClasses(value), [], value);
});

test('every trend reads differently and a drop uses the shared error colour', () => {
  const trendClasses = new Set(Object.values(STORY_TREND_TEXT_CLASS));
  assert.equal(trendClasses.size, Object.keys(STORY_TREND_TEXT_CLASS).length);
  assert.equal(STORY_TREND_TEXT_CLASS.down, ERROR_COLOR_CLASS);
  assert.ok(toClasses(STORY_TREND_TEXT_CLASS.flat).includes('text-persona-muted'));
});

test('page kickers are the slide kicker in the muted persona ink', () => {
  const classes = toClasses(PAGE_KICKER_CLASS);
  for (const name of toClasses(SLIDE_KICKER_CLASS)) assert.ok(classes.includes(name), name);
  assert.ok(classes.includes('text-persona-muted'));
});

test('the solid pill is built on the shared persona pill', () => {
  const classes = toClasses(SOLID_PILL_CLASS);
  for (const name of toClasses(PILL_BASE_CLASS)) assert.ok(classes.includes(name), name);
});
