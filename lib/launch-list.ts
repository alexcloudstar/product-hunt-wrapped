import { formatCount } from './format-count';
import type { Launch } from './year-stats';

export type LaunchRow = {
  id: string;
  name: string;
  url: string;
  upvotes: number;
  comments: number;
  bestDayLabel: string | null;
};

export const LAUNCH_LIST_MUTED_CLASS = 'text-white/50';

const SINGLE_COUNT = 1;
const SEE_VERB = 'See';
const HIDE_VERB = 'Hide';
const META_SEPARATOR = ' · ';

const formatBestDay = (rank: number | null): string | null =>
  rank === null ? null : `#${rank}`;

const formatCountWithNoun = (count: number, singular: string, plural: string): string =>
  `${formatCount(count)} ${count === SINGLE_COUNT ? singular : plural}`;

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

export function getLaunchMetaLabel({
  upvotes,
  comments,
}: Pick<LaunchRow, 'upvotes' | 'comments'>): string {
  return [
    formatCountWithNoun(upvotes, 'upvote', 'upvotes'),
    formatCountWithNoun(comments, 'comment', 'comments'),
  ].join(META_SEPARATOR);
}

export function getLaunchListToggleLabel(count: number, isOpen: boolean): string {
  const verb = isOpen ? HIDE_VERB : SEE_VERB;
  return `${verb} the ${formatCountWithNoun(count, 'launch', 'launches')}`;
}
