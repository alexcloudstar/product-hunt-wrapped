import Link from 'next/link';

import LeaderboardFilters from '@/components/LeaderboardFilters';
import LeaderboardRow from '@/components/LeaderboardRow';
import Card from '@/components/ui/Card';
import LabelWithArrow from '@/components/ui/LabelWithArrow';
import WrappedMark from '@/components/ui/WrappedMark';
import { formatCount } from '@/lib/format-count';
import {
  formatLaunchedMakers,
  type TLeaderboardYear,
  type TPersonaCount,
  type TRankedEntry,
} from '@/lib/leaderboard';
import { buildLeaderboardHref, type TLeaderboardFilter } from '@/lib/leaderboard-links';
import { LEADERBOARD_LIST_CLASS, LEADERBOARD_TITLE_CLASS } from '@/lib/styles/leaderboard-styles';
import { HOME_PATH, WRAP_YOUR_OWN_LABEL } from '@/lib/styles/profile-ui';
import { ACCENT_HIGHLIGHT_CLASS, PUBLIC_SCREEN_CLASS } from '@/lib/styles/public-screen-styles';
import { FOCUS_RING_CLASS, getButtonClass, TEXT_LINK_CLASS } from '@/lib/styles/ui-styles';
import { cn } from '@/lib/utils';
import { WRAP_YEAR } from '@/lib/year';

type TLeaderboardProps = {
  year: number;
  years: TLeaderboardYear[];
  filter: TLeaderboardFilter;
  total: number;
  personaCounts: TPersonaCount[];
  rows: TRankedEntry[];
  matchCount: number;
};

const TITLE = 'Leaderboard';
const LIST_LABEL = 'Makers ranked for';
const SHOW_ALL_LABEL = 'Show all';
const PRIMARY_BUTTON_CLASS = getButtonClass('primary');
const NOTE_CLASS = 'text-xs font-semibold text-persona-muted';
const HOME_LINK_CLASS = cn('self-start rounded-md', FOCUS_RING_CLASS);
const SHOW_ALL_LINK_CLASS = cn(TEXT_LINK_CLASS, 'font-black text-persona-ink');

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
    <Card className='flex flex-col items-start gap-5 p-6'>
      <p className='text-sm font-bold text-persona-muted'>
        {isYearEmpty ? getEmptyYearMessage(year) : getEmptyPersonaMessage(year)}
      </p>
      {isYearEmpty ? (
        <Link href={HOME_PATH} className={cn(PRIMARY_BUTTON_CLASS, 'w-full sm:w-auto')}>
          <LabelWithArrow label={WRAP_YOUR_OWN_LABEL} />
        </Link>
      ) : (
        <Link
          href={buildLeaderboardHref(year, { sort: filter.sort, persona: null })}
          className={SHOW_ALL_LINK_CLASS}
        >
          {SHOW_ALL_LABEL}
        </Link>
      )}
    </Card>
  );

  const renderList = () => (
    <ol aria-label={`${LIST_LABEL} ${year}`} className={LEADERBOARD_LIST_CLASS}>
      {rows.map(entry => (
        <LeaderboardRow key={entry.username} entry={entry} sort={filter.sort} />
      ))}
    </ol>
  );

  return (
    <main
      className={cn(
        PUBLIC_SCREEN_CLASS,
        'select-text px-5 pt-6 pb-safe-bottom-loose lg:px-10 lg:py-9',
      )}
    >
      <div className='mx-auto flex w-full max-w-md flex-col gap-6 lg:grid lg:max-w-5xl lg:grid-cols-sidebar lg:items-start lg:gap-11'>
        <aside className='flex min-w-0 flex-col gap-6 lg:sticky lg:top-9'>
          <header className='flex flex-col gap-4'>
            <Link href={HOME_PATH} className={HOME_LINK_CLASS}>
              <WrappedMark year={WRAP_YEAR} />
            </Link>
            <h1 className={LEADERBOARD_TITLE_CLASS}>
              {TITLE} <span className={ACCENT_HIGHLIGHT_CLASS}>{year}</span>
            </h1>
            <p className={NOTE_CLASS}>{formatLaunchedMakers(total, year)}</p>
          </header>

          <LeaderboardFilters
            year={year}
            years={years}
            filter={filter}
            total={total}
            personaCounts={personaCounts}
          />

          <Link
            href={HOME_PATH}
            className={cn(PRIMARY_BUTTON_CLASS, 'hidden self-start lg:inline-flex')}
          >
            <LabelWithArrow label={WRAP_YOUR_OWN_LABEL} />
          </Link>
        </aside>

        <section className='flex min-w-0 flex-col gap-5'>
          {rows.length === 0 ? renderEmptyState() : renderList()}
          {isTruncated && <p className={NOTE_CLASS}>{getTopLimitNote(rows.length, matchCount)}</p>}
          {!isYearEmpty && (
            <Link
              href={HOME_PATH}
              className={cn(PRIMARY_BUTTON_CLASS, 'w-full sm:w-auto sm:self-start lg:hidden')}
            >
              <LabelWithArrow label={WRAP_YOUR_OWN_LABEL} />
            </Link>
          )}
        </section>
      </div>
    </main>
  );
};

export default Leaderboard;
