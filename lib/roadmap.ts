import { WRAP_YEAR } from './year';

export const ROADMAP_PATH = '/roadmap';

export const getRoadmapIntro = (year: number = WRAP_YEAR): string =>
  `${year} is shipped. Submit your protocols below to shape the next build.`;
