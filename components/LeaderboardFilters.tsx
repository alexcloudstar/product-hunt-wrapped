import Link from 'next/link';
import type { ReactNode } from 'react';

import { formatCount } from '@/lib/format-count';
import {
  formatPersonaShare,
  getPersonaLabel,
  LEADERBOARD_SORTS,
  type LeaderboardYear,
  type PersonaCount,
} from '@/lib/leaderboard';
import {
  buildLeaderboardHref,
  type LeaderboardFilter,
  type LeaderboardSort,
} from '@/lib/leaderboard-links';
import { cn } from '@/lib/utils';

type TLeaderboardFiltersProps = {
  year: number;
  years: LeaderboardYear[];
  filter: LeaderboardFilter;
  total: number;
  personaCounts: PersonaCount[];
};

const SORT_LABELS: Record<LeaderboardSort, string> = {
  votes: 'Votes',
  rank: 'Best day',
  launches: 'Launches',
};

const YEAR_NAV_LABEL = 'Year';
const SORT_NAV_LABEL = 'Sort by';
const PERSONA_NAV_LABEL = 'Persona';
const ALL_PERSONAS_LABEL = 'All';
const GROUP_LABEL_CLASS =
  'mb-2 text-[9px] font-black uppercase tracking-[0.3em] text-white/30';
const PILL_CLASS =
  'min-h-11 inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-4 text-xs font-black transition-colors';
const PERSONA_ITEM_CLASS =
  'min-h-11 inline-flex shrink-0 items-center gap-2 rounded-full px-4 text-xs font-black transition-colors lg:w-full lg:justify-between lg:rounded-xl';

const getPillStateClass = (isSelected: boolean): string =>
  isSelected ? 'bg-white text-black' : 'bg-white/5 text-white/50 hover:text-white/80';

type TFilterGroupProps = {
  label: string;
  isVertical?: boolean;
  children: ReactNode;
};

const FilterGroup = ({ label, isVertical = false, children }: TFilterGroupProps) => (
  <nav aria-label={label}>
    <h2 className={GROUP_LABEL_CLASS}>{label}</h2>
    <ul
      className={cn(
        'flex gap-1.5 overflow-x-auto *:shrink-0',
        isVertical && 'lg:flex-col lg:overflow-visible'
      )}
    >
      {children}
    </ul>
  </nav>
);

const LeaderboardFilters = ({
  year,
  years,
  filter,
  total,
  personaCounts,
}: TLeaderboardFiltersProps) => {
  const isAllSelected = filter.persona === null;

  return (
    <div className='flex flex-col gap-4'>
      <FilterGroup label={YEAR_NAV_LABEL}>
        {years.map(entry => {
          const isSelected = entry.year === year;
          return (
            <li key={entry.year}>
              <Link
                href={buildLeaderboardHref(entry.year, {
                  sort: filter.sort,
                  persona: null,
                })}
                aria-current={isSelected ? 'page' : undefined}
                className={cn(PILL_CLASS, 'min-w-16', getPillStateClass(isSelected))}
              >
                {entry.year}
              </Link>
            </li>
          );
        })}
      </FilterGroup>

      <FilterGroup label={SORT_NAV_LABEL}>
        {LEADERBOARD_SORTS.map(sort => {
          const isSelected = sort === filter.sort;
          return (
            <li key={sort}>
              <Link
                href={buildLeaderboardHref(year, { sort, persona: filter.persona })}
                aria-current={isSelected ? 'true' : undefined}
                className={cn(PILL_CLASS, getPillStateClass(isSelected))}
              >
                {SORT_LABELS[sort]}
              </Link>
            </li>
          );
        })}
      </FilterGroup>

      {personaCounts.length > 0 && (
        <FilterGroup label={PERSONA_NAV_LABEL} isVertical>
          <li>
            <Link
              href={buildLeaderboardHref(year, { sort: filter.sort, persona: null })}
              aria-current={isAllSelected ? 'true' : undefined}
              className={cn(PERSONA_ITEM_CLASS, getPillStateClass(isAllSelected))}
            >
              <span>{ALL_PERSONAS_LABEL}</span>
              <span className='opacity-60'>{formatCount(total)}</span>
            </Link>
          </li>
          {personaCounts.map(({ key, name, count }) => {
            const isSelected = key === filter.persona;
            return (
              <li key={key}>
                <Link
                  href={buildLeaderboardHref(year, { sort: filter.sort, persona: key })}
                  aria-current={isSelected ? 'true' : undefined}
                  className={cn(PERSONA_ITEM_CLASS, getPillStateClass(isSelected))}
                >
                  <span>{getPersonaLabel({ name })}</span>
                  <span className='opacity-60'>{formatPersonaShare(count, total)}</span>
                </Link>
              </li>
            );
          })}
        </FilterGroup>
      )}
    </div>
  );
};

export default LeaderboardFilters;
