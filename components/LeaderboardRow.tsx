import Link from 'next/link';

import Avatar from '@/components/ui/Avatar';
import PersonaChip from '@/components/ui/PersonaChip';
import UpvoteBox from '@/components/ui/UpvoteBox';
import { formatCount, formatRank } from '@/lib/format-count';
import { getPersonaLabel, type TRankedEntry } from '@/lib/leaderboard';
import type { TLeaderboardSort } from '@/lib/leaderboard-links';
import {
  LEADERBOARD_AVATAR_CLASS,
  LEADERBOARD_CHIP_LINE_CLASS,
  LEADERBOARD_MAKER_LINK_CLASS,
  LEADERBOARD_MAKER_TEXT_CLASS,
  LEADERBOARD_METRIC_CLASS,
  LEADERBOARD_METRIC_UNIT_CLASS,
  LEADERBOARD_METRIC_VALUE_CLASS,
  LEADERBOARD_METRICS_CLASS,
  LEADERBOARD_NAME_CLASS,
  LEADERBOARD_RANK_CLASS,
  LEADERBOARD_ROW_CLASS,
  LEADERBOARD_USERNAME_CLASS,
} from '@/lib/styles/leaderboard-styles';
import { getPersonaDataProps } from '@/lib/styles/persona-theme';
import { getPublicProfilePath } from '@/lib/profile-view';
import { cn } from '@/lib/utils';

type TLeaderboardRowProps = {
  entry: TRankedEntry;
  sort: TLeaderboardSort;
};

type TRowMetric = {
  sort: TLeaderboardSort;
  unit: string;
  value: string;
};

const USERNAME_PREFIX = '@';
const VOTES_SORT: TLeaderboardSort = 'votes';
const METRIC_UNITS = { rank: 'best day', launches: 'launches', votes: 'votes' };
const HIDDEN_ON_MOBILE_CLASS = 'hidden lg:flex';
const UPVOTE_CELL_CLASS = 'flex';
const SCREEN_READER_ONLY_CLASS = 'sr-only';

const getRowMetrics = (entry: TRankedEntry): TRowMetric[] => [
  { sort: 'rank', unit: METRIC_UNITS.rank, value: formatRank(entry.bestDailyRank) },
  { sort: 'launches', unit: METRIC_UNITS.launches, value: formatCount(entry.launches) },
];

const LeaderboardRow = ({ entry, sort }: TLeaderboardRowProps) => {
  const { username, name, avatarUrl, persona, rank } = entry;

  return (
    <li {...getPersonaDataProps(persona.key)} className={LEADERBOARD_ROW_CLASS}>
      <span className={LEADERBOARD_RANK_CLASS}>{rank}</span>
      <Link href={getPublicProfilePath(username)} className={LEADERBOARD_MAKER_LINK_CLASS}>
        <Avatar src={avatarUrl} size='sm' className={LEADERBOARD_AVATAR_CLASS} />
        <span className={LEADERBOARD_MAKER_TEXT_CLASS}>
          <span className={LEADERBOARD_NAME_CLASS}>{name ?? `${USERNAME_PREFIX}${username}`}</span>
          <span className={LEADERBOARD_USERNAME_CLASS}>
            {USERNAME_PREFIX}
            {username}
          </span>
          <span className={LEADERBOARD_CHIP_LINE_CLASS}>
            <PersonaChip persona={persona.key} label={getPersonaLabel(persona)} />
          </span>
        </span>
      </Link>
      <div className={LEADERBOARD_METRICS_CLASS}>
        {getRowMetrics(entry).map(metric => (
          <span
            key={metric.sort}
            className={cn(LEADERBOARD_METRIC_CLASS, metric.sort !== sort && HIDDEN_ON_MOBILE_CLASS)}
          >
            <span className={LEADERBOARD_METRIC_VALUE_CLASS}>{metric.value}</span>
            <span className={LEADERBOARD_METRIC_UNIT_CLASS}>{metric.unit}</span>
          </span>
        ))}
        <span className={cn(UPVOTE_CELL_CLASS, sort !== VOTES_SORT && HIDDEN_ON_MOBILE_CLASS)}>
          <UpvoteBox count={formatCount(entry.votesReceived)} />
          <span className={SCREEN_READER_ONLY_CLASS}>{METRIC_UNITS.votes}</span>
        </span>
      </div>
    </li>
  );
};

export default LeaderboardRow;
