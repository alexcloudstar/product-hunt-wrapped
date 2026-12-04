import { WRAP_YEAR } from './year';

export const ROADMAP_PATH = '/roadmap';

export type TRoadmapSuggestion = {
  id: string;
  title: string;
  code: string;
  status: string;
  voteCount: number;
};

export const getRoadmapIntro = (year: number = WRAP_YEAR): string =>
  `${year} is shipped. Submit your protocols below to shape the next build.`;
