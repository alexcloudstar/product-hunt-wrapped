import Link from 'next/link';

import LeaderboardFilters from '@/components/LeaderboardFilters';
import LeaderboardRow from '@/components/LeaderboardRow';
import { formatCount } from '@/lib/format-count';
import {
  formatLaunchedMakers,
  type LeaderboardYear,
  type PersonaCount,
  type RankedEntry,
} from '@/lib/leaderboard';
import { buildLeaderboardHref, type LeaderboardFilter } from '@/lib/leaderboard-links';
import {
  LEADERBOARD_CELL_X_CLASS,
  LEADERBOARD_RANK_CELL_CLASS,
  LEADERBOARD_TITLE_CLASS,
} from '@/lib/leaderboard-styles';
import { HOME_PATH, WRAP_YOUR_OWN_LABEL } from '@/lib/profile-ui';
import { getButtonClass, TEXT_LINK_CLASS } from '@/lib/ui-styles';
import { cn } from '@/lib/utils';

type TLeaderboardProps = {
  year: number;
  years: LeaderboardYear[];
  filter: LeaderboardFilter;
  total: number;
  personaCounts: PersonaCount[];
  rows: RankedEntry[];
  matchCount: number;
};

const BRAND_LABEL = 'PH WRAPPED';
const BRAND_MARK = '.';
const TITLE = 'Leaderboard';
const TABLE_CAPTION = 'Makers ranked for';
const SHOW_ALL_LABEL = 'Show all';
const COLUMN_LABELS = {
  rank: 'Rank',
  maker: 'Maker',
  persona: 'Persona',
  votes: 'Votes',
  bestDay: 'Best day',
  launches: 'Launches',
};
const MOBILE_METRIC_LABELS = {
  votes: COLUMN_LABELS.votes,
  rank: COLUMN_LABELS.bestDay,
  launches: COLUMN_LABELS.launches,
};
const HEADER_TEXT_CLASS =
  'pt-4 pb-3 text-[8px] font-extrabold uppercase tracking-[0.15em] text-white/50';
const HEADER_CELL_CLASS = cn(HEADER_TEXT_CLASS, LEADERBOARD_CELL_X_CLASS);
const RANK_HEADER_CLASS = cn(HEADER_TEXT_CLASS, LEADERBOARD_RANK_CELL_CLASS);
const STAT_HEADER_CLASS = cn(HEADER_CELL_CLASS, 'hidden text-right lg:table-cell');
const PRIMARY_BUTTON_CLASS = getButtonClass('primary');
const SHOW_ALL_LINK_CLASS = cn(
  TEXT_LINK_CLASS,
  'font-black text-[#FF6154] decoration-[#FF6154]/40 hover:text-[#FF6154]/80'
);

const getEmptyYearMessage = (year: number): string =>
  `No one has wrapped ${year} yet. Be the first.`;

const getEmptyPersonaMessage = (year: number): string =>
  `No makers with this persona in ${year} yet.`;

const getTopLimitNote = (shown: number, matched: number): string =>
  `Showing the top ${shown} of ${formatCount(matched)}.`;

const Leaderboard = ({
  year,
  years,
  filter,
  total,
  personaCounts,
  rows,
  matchCount,
}: TLeaderboardProps) => {
  const isYearEmpty = total === 0;
  const isTruncated = matchCount > rows.length;

  const renderEmptyState = () => (
    <div className='flex flex-col items-start gap-5 rounded-[22px] border border-white/8 bg-white/4 p-6'>
      <p className='text-sm font-bold text-white/60'>
        {isYearEmpty
          ? getEmptyYearMessage(year)
          : getEmptyPersonaMessage(year)}
      </p>
      {isYearEmpty ? (
        <Link href={HOME_PATH} className={cn(PRIMARY_BUTTON_CLASS, 'w-full sm:w-auto')}>
          {WRAP_YOUR_OWN_LABEL}
        </Link>
      ) : (
        <Link
          href={buildLeaderboardHref(year, { sort: filter.sort, persona: null })}
          className={SHOW_ALL_LINK_CLASS}
        >
          {SHOW_ALL_LABEL}
        </Link>
      )}
    </div>
  );

  const renderTable = () => (
    <div className='overflow-hidden rounded-[22px] border border-white/8 bg-white/4'>
      <table className='w-full table-fixed border-collapse lg:table-auto'>
        <caption className='sr-only'>
          {TABLE_CAPTION} {year}
        </caption>
        <thead>
          <tr className='text-left'>
            <th scope='col' className={RANK_HEADER_CLASS}>
              {COLUMN_LABELS.rank}
            </th>
            <th scope='col' className={HEADER_CELL_CLASS}>
              {COLUMN_LABELS.maker}
            </th>
            <th scope='col' className={cn(HEADER_CELL_CLASS, 'hidden lg:table-cell')}>
              {COLUMN_LABELS.persona}
            </th>
            <th scope='col' className={STAT_HEADER_CLASS}>
              {COLUMN_LABELS.votes}
            </th>
            <th scope='col' className={STAT_HEADER_CLASS}>
              {COLUMN_LABELS.bestDay}
            </th>
            <th scope='col' className={STAT_HEADER_CLASS}>
              {COLUMN_LABELS.launches}
            </th>
            <th scope='col' className={cn(HEADER_CELL_CLASS, 'w-20 text-right min-[400px]:w-24 lg:hidden')}>
              {MOBILE_METRIC_LABELS[filter.sort]}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(entry => (
            <LeaderboardRow key={entry.username} entry={entry} sort={filter.sort} />
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <main className='min-h-dvh select-text bg-black px-5 pt-6 pb-[max(2rem,env(safe-area-inset-bottom))] text-white lg:px-10 lg:py-9'>
      <div className='mx-auto flex w-full max-w-md flex-col gap-6 lg:grid lg:max-w-5xl lg:grid-cols-[240px_1fr] lg:items-start lg:gap-11'>
        <aside className='flex min-w-0 flex-col gap-6 lg:sticky lg:top-9'>
          <header className='flex flex-col gap-4'>
            <Link
              href={HOME_PATH}
              className='self-start text-xs font-black italic tracking-tight'
            >
              {BRAND_LABEL}
              <span className='text-[#FF6154]'>{BRAND_MARK}</span>
            </Link>
            <h1 className={LEADERBOARD_TITLE_CLASS}>
              {TITLE} <span className='text-[#FF6154]'>{year}</span>
            </h1>
            <p className='text-[11px] font-bold text-white/50'>
              {formatLaunchedMakers(total, year)}
            </p>
          </header>

          <LeaderboardFilters
            year={year}
            years={years}
            filter={filter}
            total={total}
            personaCounts={personaCounts}
          />

          <Link href={HOME_PATH} className={cn(PRIMARY_BUTTON_CLASS, 'hidden self-start lg:inline-flex')}>
            {WRAP_YOUR_OWN_LABEL}
          </Link>
        </aside>

        <section className='flex min-w-0 flex-col gap-5'>
          {rows.length === 0 ? renderEmptyState() : renderTable()}
          {isTruncated && (
            <p className='text-[11px] font-bold text-white/50'>
              {getTopLimitNote(rows.length, matchCount)}
            </p>
          )}
          {!isYearEmpty && (
            <Link href={HOME_PATH} className={cn(PRIMARY_BUTTON_CLASS, 'w-full sm:w-auto sm:self-start lg:hidden')}>
              {WRAP_YOUR_OWN_LABEL}
            </Link>
          )}
        </section>
      </div>
    </main>
  );
};

export default Leaderboard;
