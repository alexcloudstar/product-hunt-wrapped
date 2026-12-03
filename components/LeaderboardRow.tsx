import Image from 'next/image';
import Link from 'next/link';

import PersonaChip from '@/components/ui/PersonaChip';
import UpvoteBox from '@/components/ui/UpvoteBox';
import { formatCount } from '@/lib/format-count';
import { getPersonaLabel, type RankedEntry } from '@/lib/leaderboard';
import type { LeaderboardSort } from '@/lib/leaderboard-links';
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
  LEADERBOARD_NAME_LINE_CLASS,
  LEADERBOARD_RANK_CLASS,
  LEADERBOARD_USERNAME_CLASS,
  VIEWER_LABEL,
  VIEWER_PILL_CLASS,
  getAvatarRingClass,
  getLeaderboardRowClass,
} from '@/lib/leaderboard-styles';
import { getPersonaDataProps } from '@/lib/persona-theme';
import { getPublicProfilePath } from '@/lib/profile-view';
import { cn } from '@/lib/utils';

type TLeaderboardRowProps = {
  entry: RankedEntry;
  sort: LeaderboardSort;
  isViewer: boolean;
};

type TRowMetric = {
  sort: LeaderboardSort;
  unit: string;
  value: string;
};

const AVATAR_SIZE = 36;
const NO_VALUE_LABEL = '-';
const USERNAME_PREFIX = '@';
const VOTES_SORT: LeaderboardSort = 'votes';
const VOTES_UNIT = 'votes';
const HIDDEN_ON_MOBILE_CLASS = 'hidden lg:flex';
const UPVOTE_CELL_CLASS = 'flex';

const formatRank = (rank: number | null): string =>
  rank === null ? NO_VALUE_LABEL : `#${rank}`;

const getRowMetrics = (entry: RankedEntry): TRowMetric[] => [
  { sort: 'rank', unit: 'best day', value: formatRank(entry.bestDailyRank) },
  { sort: 'launches', unit: 'launches', value: formatCount(entry.launches) },
];

const LeaderboardRow = ({ entry, sort, isViewer }: TLeaderboardRowProps) => {
  const { username, name, avatarUrl, persona, rank } = entry;
  const avatarClass = cn(LEADERBOARD_AVATAR_CLASS, getAvatarRingClass());

  return (
    <li {...getPersonaDataProps(persona.key)} className={getLeaderboardRowClass(isViewer)}>
      <span className={LEADERBOARD_RANK_CLASS}>{rank}</span>
      <Link href={getPublicProfilePath(username)} className={LEADERBOARD_MAKER_LINK_CLASS}>
        {avatarUrl ? (
          <Image
            src={avatarUrl}
            alt=''
            width={AVATAR_SIZE}
            height={AVATAR_SIZE}
            unoptimized
            className={avatarClass}
          />
        ) : (
          <span className={avatarClass} />
        )}
        <span className={LEADERBOARD_MAKER_TEXT_CLASS}>
          <span className={LEADERBOARD_NAME_LINE_CLASS}>
            <span className={LEADERBOARD_NAME_CLASS}>
              {name ?? `${USERNAME_PREFIX}${username}`}
            </span>
            {isViewer && <span className={VIEWER_PILL_CLASS}>{VIEWER_LABEL}</span>}
          </span>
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
          <span className='sr-only'>{VOTES_UNIT}</span>
        </span>
      </div>
    </li>
  );
};

export default LeaderboardRow;
