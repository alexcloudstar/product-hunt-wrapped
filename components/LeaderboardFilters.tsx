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
import {
  FILTER_LIST_CLASS,
  getPersonaItemClass,
  PERSONA_LIST_CLASS,
} from '@/lib/leaderboard-styles';
import { getChipClass } from '@/lib/ui-styles';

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
  'mb-3 text-[9px] font-black uppercase tracking-[0.3em] text-white/50';
const PERSONA_LABEL_CLASS = 'min-w-0 truncate';
const PERSONA_SHARE_CLASS = 'shrink-0 opacity-60';

type TFilterGroupProps = {
  label: string;
  isVertical?: boolean;
  children: ReactNode;
};

const FilterGroup = ({ label, isVertical = false, children }: TFilterGroupProps) => (
  <nav aria-label={label}>
    <h2 className={GROUP_LABEL_CLASS}>{label}</h2>
    <ul className={isVertical ? PERSONA_LIST_CLASS : FILTER_LIST_CLASS}>{children}</ul>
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
    <div className='flex flex-col gap-6'>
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
                className={getChipClass(isSelected)}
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
                className={getChipClass(isSelected)}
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
              className={getPersonaItemClass(isAllSelected)}
            >
              <span className={PERSONA_LABEL_CLASS}>{ALL_PERSONAS_LABEL}</span>
              <span className={PERSONA_SHARE_CLASS}>{formatCount(total)}</span>
            </Link>
          </li>
          {personaCounts.map(({ key, name, count }) => {
            const isSelected = key === filter.persona;
            return (
              <li key={key}>
                <Link
                  href={buildLeaderboardHref(year, { sort: filter.sort, persona: key })}
                  aria-current={isSelected ? 'true' : undefined}
                  className={getPersonaItemClass(isSelected)}
                >
                  <span className={PERSONA_LABEL_CLASS}>{getPersonaLabel({ name })}</span>
                  <span className={PERSONA_SHARE_CLASS}>{formatPersonaShare(count, total)}</span>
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
