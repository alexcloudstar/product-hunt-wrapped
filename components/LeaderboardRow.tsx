import Image from 'next/image';
import Link from 'next/link';

import { formatCount } from '@/lib/format-count';
import { getPersonaLabel, type RankedEntry } from '@/lib/leaderboard';
import type { LeaderboardSort } from '@/lib/leaderboard-links';
import {
  LEADERBOARD_CELL_X_CLASS,
  LEADERBOARD_RANK_CELL_CLASS,
} from '@/lib/leaderboard-styles';
import { getPublicProfilePath } from '@/lib/profile-view';
import { cn } from '@/lib/utils';

type TLeaderboardRowProps = {
  entry: RankedEntry;
  sort: LeaderboardSort;
};

type SortMetric = { value: string; unit: string };

const AVATAR_SIZE = 32;
const PODIUM_LAST_RANK = 3;
const NO_VALUE_LABEL = '-';
const USERNAME_PREFIX = '@';
const CELL_VERTICAL_CLASS = 'py-3 align-middle';
const CELL_CLASS = cn(CELL_VERTICAL_CLASS, LEADERBOARD_CELL_X_CLASS);
const STAT_CELL_CLASS = cn(CELL_CLASS, 'hidden text-right font-black tabular-nums lg:table-cell');

const formatRank = (rank: number | null): string =>
  rank === null ? NO_VALUE_LABEL : `#${rank}`;

const SORT_METRICS: Record<LeaderboardSort, (entry: RankedEntry) => SortMetric> = {
  votes: entry => ({ value: formatCount(entry.votesReceived), unit: 'votes' }),
  rank: entry => ({ value: formatRank(entry.bestDailyRank), unit: 'best day' }),
  launches: entry => ({ value: formatCount(entry.launches), unit: 'launches' }),
};

const LeaderboardRow = ({ entry, sort }: TLeaderboardRowProps) => {
  const { username, name, avatarUrl, persona, rank } = entry;
  const isPodium = rank <= PODIUM_LAST_RANK;
  const metric = SORT_METRICS[sort](entry);
  const personaLabel = getPersonaLabel(persona);

  return (
    <tr className='border-t border-white/5 first:border-t-0'>
      <td
        className={cn(
          CELL_VERTICAL_CLASS,
          LEADERBOARD_RANK_CELL_CLASS,
          'text-sm font-black italic tabular-nums',
          isPodium ? 'text-[#FF6154]' : 'text-white/50'
        )}
      >
        {rank}
      </td>
      <td className={cn(CELL_CLASS, 'max-w-0 w-full')}>
        <Link
          href={getPublicProfilePath(username)}
          className='group flex items-center gap-3 min-w-0'
        >
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt=''
              width={AVATAR_SIZE}
              height={AVATAR_SIZE}
              unoptimized
              className='size-8 shrink-0 rounded-full'
            />
          ) : (
            <span className='size-8 shrink-0 rounded-full bg-white/10' />
          )}
          <span className='min-w-0'>
            <span className='block truncate text-sm font-black group-hover:text-[#FF6154] transition-colors'>
              {name ?? `${USERNAME_PREFIX}${username}`}
            </span>
            <span className='block truncate text-[11px] font-bold text-white/50'>
              {USERNAME_PREFIX}
              {username}
              <span className='lg:hidden'>
                {' · '}
                <span className='italic text-[#FF6154]'>{personaLabel}</span>
              </span>
            </span>
          </span>
        </Link>
      </td>
      <td
        className={cn(
          CELL_CLASS,
          'hidden whitespace-nowrap text-xs font-extrabold italic text-[#FF6154] lg:table-cell'
        )}
      >
        {personaLabel}
      </td>
      <td className={STAT_CELL_CLASS}>{formatCount(entry.votesReceived)}</td>
      <td className={STAT_CELL_CLASS}>{formatRank(entry.bestDailyRank)}</td>
      <td className={STAT_CELL_CLASS}>{formatCount(entry.launches)}</td>
      <td className={cn(CELL_CLASS, 'text-right lg:hidden')}>
        <span className='block text-sm font-black tabular-nums'>{metric.value}</span>
        <span className='block text-[8px] font-extrabold uppercase tracking-[0.15em] text-white/50'>
          {metric.unit}
        </span>
      </td>
    </tr>
  );
};

export default LeaderboardRow;
