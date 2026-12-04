export const SKELETON_BLOCK_CLASS = 'motion-safe:animate-pulse rounded-md bg-persona-ink/10';
export const LOADING_LABEL = 'Loading';

export const LEADERBOARD_SKELETON_ROW_COUNT = 8;
export const LEADERBOARD_SKELETON_FILTER_COUNT = 4;

export const getPlaceholderKeys = (count: number): number[] =>
  Array.from({ length: count }, (_, index) => index);
