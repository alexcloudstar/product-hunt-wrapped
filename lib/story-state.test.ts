import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SLIDE, buildSlides, getStoryStartState } from './story-state';
import { getYearStats, type Launch } from './year-stats';

const STORY_YEAR = 2025;
const LAUNCH_COUNT_ABOVE_CAP = 5;

const makeLaunch = (index: number): Launch => ({
  id: `launch-${index}`,
  name: `Launch ${index}`,
  tagline: 'A product',
  slug: `launch-${index}`,
  url: `https://example.com/launch-${index}`,
  featuredAt: '2025-06-15T12:00:00Z',
  scheduledAt: null,
  createdAt: '2025-06-01T12:00:00Z',
  votesCount: 10 + index,
  commentsCount: 2,
  dailyRank: null,
  weeklyRank: null,
  monthlyRank: null,
  yearlyRank: null,
});

const makeLaunches = (count: number): Launch[] =>
  Array.from({ length: count }, (_, index) => makeLaunch(index));

const isProductSlide = (slide: string) =>
  slide.startsWith(SLIDE.productPrefix);

test('getStoryStartState starts the given year at the first slide', () => {
  assert.deepEqual(getStoryStartState(STORY_YEAR), { year: STORY_YEAR, step: 0 });
});

test('buildSlides for a year with no launches has no product slides and ends with the persona and final slides', () => {
  const slides = buildSlides({
    stats: getYearStats([], STORY_YEAR),
    votedCount: 4,
    huntedCount: 2,
    hasComparison: false,
  });
  assert.equal(slides.filter(isProductSlide).length, 0);
  assert.deepEqual(slides.slice(-3), [
    SLIDE.personaTrigger,
    SLIDE.personaReveal,
    SLIDE.final,
  ]);
  assert.deepEqual(slides, [
    SLIDE.summary,
    SLIDE.age,
    SLIDE.support,
    SLIDE.hunter,
    SLIDE.personaTrigger,
    SLIDE.personaReveal,
    SLIDE.final,
  ]);
});

test('buildSlides caps product slides when the year has more launches than the cap', () => {
  const slides = buildSlides({
    stats: getYearStats(makeLaunches(LAUNCH_COUNT_ABOVE_CAP), STORY_YEAR),
    votedCount: 4,
    huntedCount: 0,
    hasComparison: false,
  });
  assert.deepEqual(slides.filter(isProductSlide), [
    `${SLIDE.productPrefix}0`,
    `${SLIDE.productPrefix}1`,
    `${SLIDE.productPrefix}2`,
  ]);
  assert.ok(slides.includes(SLIDE.votes));
  assert.ok(!slides.includes(SLIDE.hunter));
});

test('buildSlides drops the support slide when nothing was upvoted', () => {
  const slides = buildSlides({
    stats: getYearStats(makeLaunches(1), STORY_YEAR),
    votedCount: 0,
    huntedCount: 0,
    hasComparison: false,
  });
  assert.ok(!slides.includes(SLIDE.support));
  assert.deepEqual(slides.slice(0, 3), [
    SLIDE.summary,
    SLIDE.age,
    `${SLIDE.productPrefix}0`,
  ]);
});

test('buildSlides adds the rank slide only when the best launch has a rank', () => {
  const rankedLaunch = { ...makeLaunch(0), dailyRank: 4 };
  const ranked = buildSlides({
    stats: getYearStats([rankedLaunch], STORY_YEAR),
    votedCount: 0,
    huntedCount: 0,
    hasComparison: false,
  });
  const unranked = buildSlides({
    stats: getYearStats([makeLaunch(0)], STORY_YEAR),
    votedCount: 0,
    huntedCount: 0,
    hasComparison: false,
  });
  assert.ok(ranked.includes(SLIDE.rank));
  assert.ok(!unranked.includes(SLIDE.rank));
});

test('buildSlides puts the compare slide right before the persona trigger when a comparison exists', () => {
  const slides = buildSlides({
    stats: getYearStats(makeLaunches(2), STORY_YEAR),
    votedCount: 0,
    huntedCount: 0,
    hasComparison: true,
  });
  assert.deepEqual(slides.slice(-4), [
    SLIDE.compare,
    SLIDE.personaTrigger,
    SLIDE.personaReveal,
    SLIDE.final,
  ]);
});

test('buildSlides skips the compare slide when there is no comparison', () => {
  const slides = buildSlides({
    stats: getYearStats(makeLaunches(2), STORY_YEAR),
    votedCount: 0,
    huntedCount: 0,
    hasComparison: false,
  });
  assert.ok(!slides.includes(SLIDE.compare));
});

test('buildSlides opens with the goal recap when last year had a goal', () => {
  const slides = buildSlides({
    stats: getYearStats(makeLaunches(1), STORY_YEAR),
    votedCount: 0,
    huntedCount: 0,
    hasComparison: false,
    hasGoalRecap: true,
  });
  assert.deepEqual(slides.slice(0, 2), [SLIDE.goalRecap, SLIDE.summary]);
  assert.equal(slides.filter((slide) => slide === SLIDE.goalRecap).length, 1);
});

test('buildSlides leaves out the goal recap without a goal', () => {
  const slides = buildSlides({
    stats: getYearStats(makeLaunches(1), STORY_YEAR),
    votedCount: 0,
    huntedCount: 0,
    hasComparison: false,
  });
  assert.ok(!slides.includes(SLIDE.goalRecap));
  assert.equal(slides[0], SLIDE.summary);
});

const launchInWeek = (index: number, featuredAt: string, topicNames: string[] = []): Launch => ({
  ...makeLaunch(index),
  featuredAt,
  topics: { nodes: topicNames.map((name) => ({ name })) },
});

test('buildSlides adds the niche and rhythm slides after the hunter slide', () => {
  const launches = [
    launchInWeek(0, '2025-03-04T16:00:00Z', ['Productivity']),
    launchInWeek(1, '2025-03-11T16:00:00Z', ['Productivity']),
  ];
  const slides = buildSlides({
    stats: getYearStats(launches, STORY_YEAR),
    votedCount: 0,
    huntedCount: 1,
    hasComparison: false,
  });
  const hunterIndex = slides.indexOf(SLIDE.hunter);
  assert.deepEqual(slides.slice(hunterIndex, hunterIndex + 3), [
    SLIDE.hunter,
    SLIDE.niche,
    SLIDE.rhythm,
  ]);
});

test('buildSlides skips the rhythm slide for a single launch and the niche slide without topics', () => {
  const slides = buildSlides({
    stats: getYearStats([makeLaunch(0)], STORY_YEAR),
    votedCount: 0,
    huntedCount: 0,
    hasComparison: false,
  });
  assert.ok(!slides.includes(SLIDE.rhythm));
  assert.ok(!slides.includes(SLIDE.niche));
});
