import { formatCountWithNoun, formatRank } from './format-count';
import type { TLaunch } from './year-stats';

export type TLaunchRow = {
  id: string;
  name: string;
  url: string;
  upvotes: number;
  comments: number;
  bestDayLabel: string | null;
};

const SEE_VERB = 'See';
const HIDE_VERB = 'Hide';
const META_SEPARATOR = ' · ';

const formatBestDay = (rank: number | null): string | null =>
  rank === null ? null : formatRank(rank);

export function getLaunchRows(launches: TLaunch[]): TLaunchRow[] {
  return launches.map(launch => ({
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
}: Pick<TLaunchRow, 'upvotes' | 'comments'>): string {
  return [
    formatCountWithNoun(upvotes, 'upvote', 'upvotes'),
    formatCountWithNoun(comments, 'comment', 'comments'),
  ].join(META_SEPARATOR);
}

export function getLaunchListToggleLabel(count: number, isOpen: boolean): string {
  const verb = isOpen ? HIDE_VERB : SEE_VERB;
  return `${verb} the ${formatCountWithNoun(count, 'launch', 'launches')}`;
}
