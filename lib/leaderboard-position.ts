import { formatCount } from './format-count';

export type LeaderboardPosition = {
  rank: number;
  total: number;
};

const SINGLE_MAKER_COUNT = 1;

export function formatLeaderboardPosition({ rank, total }: LeaderboardPosition): string {
  const noun = total === SINGLE_MAKER_COUNT ? 'maker' : 'makers';
  return `#${formatCount(rank)} of ${formatCount(total)} ${noun}`;
}
