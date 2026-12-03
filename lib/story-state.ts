import { getLaunchRhythm } from './launch-rhythm';
import { getTopTopic } from './launch-topics';
import type { YearStats } from './year-stats';

export const SLIDE = {
  goalRecap: 'goal-recap',
  summary: 'summary',
  age: 'age',
  support: 'support',
  productPrefix: 'product-',
  hunter: 'hunter',
  niche: 'niche',
  rhythm: 'rhythm',
  rank: 'rank',
  votes: 'votes',
  compare: 'compare',
  personaTrigger: 'persona-trigger',
  personaReveal: 'persona-reveal',
  final: 'final',
} as const;

const MAX_PRODUCT_SLIDES = 3;

export const SIGN_IN_STEP = -2;
export const PROFILE_STEP = -1;
const FIRST_STORY_STEP = 0;

export type StoryStart = { year: number; step: 0 };

export type SlideInput = {
  stats: YearStats;
  votedCount: number;
  huntedCount: number;
  hasComparison: boolean;
  hasGoalRecap?: boolean;
};

export function getStoryStartState(year: number): StoryStart {
  return { year, step: FIRST_STORY_STEP };
}

export function buildSlides({
  stats,
  votedCount,
  huntedCount,
  hasComparison,
  hasGoalRecap = false,
}: SlideInput): string[] {
  const activeSlides: string[] = [SLIDE.summary, SLIDE.age];
  if (hasGoalRecap) activeSlides.unshift(SLIDE.goalRecap);
  if (votedCount > 0) activeSlides.push(SLIDE.support);
  stats.launches
    .slice(0, MAX_PRODUCT_SLIDES)
    .forEach((_, i) => activeSlides.push(`${SLIDE.productPrefix}${i}`));
  if (huntedCount > 0) activeSlides.push(SLIDE.hunter);

  if (getTopTopic(stats.launches) !== null) activeSlides.push(SLIDE.niche);
  if (getLaunchRhythm(stats.launches) !== null) activeSlides.push(SLIDE.rhythm);

  const hasRank =
    stats.bestLaunch !== null &&
    (stats.bestLaunch.dailyRank !== null ||
      stats.bestLaunch.yearlyRank !== null);
  if (hasRank) activeSlides.push(SLIDE.rank);
  if (stats.upvotesReceived > 0) activeSlides.push(SLIDE.votes);
  if (hasComparison) activeSlides.push(SLIDE.compare);
  activeSlides.push(SLIDE.personaTrigger, SLIDE.personaReveal, SLIDE.final);
  return activeSlides;
}
