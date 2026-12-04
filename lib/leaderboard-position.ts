import { formatCount, pluralize } from './format-count';

export type TLeaderboardPosition = {
  rank: number;
  total: number;
};

export function formatLeaderboardPosition({ rank, total }: TLeaderboardPosition): string {
  const noun = pluralize(total, 'maker', 'makers');
  return `#${formatCount(rank)} of ${formatCount(total)} ${noun}`;
}
