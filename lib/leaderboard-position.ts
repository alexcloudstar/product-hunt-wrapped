export type LeaderboardPosition = {
  rank: number;
  total: number;
};

const SINGLE_MAKER_COUNT = 1;
const numberFormatter = new Intl.NumberFormat('en-US');

export function formatLeaderboardPosition({ rank, total }: LeaderboardPosition): string {
  const noun = total === SINGLE_MAKER_COUNT ? 'maker' : 'makers';
  return `#${numberFormatter.format(rank)} of ${numberFormatter.format(total)} ${noun}`;
}
