import { formatCount } from './format-count';
import type { Launch } from './year-stats';

export type LaunchRow = {
  id: string;
  name: string;
  url: string;
  upvotes: number;
  comments: number;
  bestDayLabel: string;
};

const NO_RANK_LABEL = '-';
const SINGLE_LAUNCH_COUNT = 1;
const SEE_VERB = 'See';
const HIDE_VERB = 'Hide';

const formatBestDay = (rank: number | null): string =>
  rank === null ? NO_RANK_LABEL : `#${rank}`;

export function getLaunchRows(launches: Launch[]): LaunchRow[] {
  return launches.map((launch) => ({
    id: launch.id,
    name: launch.name,
    url: launch.url,
    upvotes: launch.votesCount,
    comments: launch.commentsCount,
    bestDayLabel: formatBestDay(launch.dailyRank),
  }));
}

export function getLaunchListToggleLabel(count: number, isOpen: boolean): string {
  const verb = isOpen ? HIDE_VERB : SEE_VERB;
  const noun = count === SINGLE_LAUNCH_COUNT ? 'launch' : 'launches';
  return `${verb} the ${formatCount(count)} ${noun}`;
}
