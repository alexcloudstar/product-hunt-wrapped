import Link from 'next/link';
import type { ReactNode } from 'react';

import { formatCount } from '@/lib/format-count';
import {
  formatPersonaShare,
  getPersonaLabel,
  LEADERBOARD_SORTS,
  type TLeaderboardYear,
  type TPersonaCount,
} from '@/lib/leaderboard';
import {
  buildLeaderboardHref,
  type TLeaderboardFilter,
  type TLeaderboardSort,
} from '@/lib/leaderboard-links';
import {
  FILTER_LIST_CLASS,
  getPersonaItemClass,
  PERSONA_DOT_CLASS,
  PERSONA_ITEM_LABEL_CLASS,
  PERSONA_LIST_CLASS,
} from '@/lib/styles/leaderboard-styles';
import { getPersonaDataProps } from '@/lib/styles/persona-theme';
import { EYEBROW_CLASS } from '@/lib/styles/public-screen-styles';
import { STAT_LABELS } from '@/lib/copy/stat-labels';
import { getChipClass } from '@/lib/styles/ui-styles';
import { cn } from '@/lib/utils';

type TLeaderboardFiltersProps = {
  year: number;
  years: TLeaderboardYear[];
  filter: TLeaderboardFilter;
  total: number;
  personaCounts: TPersonaCount[];
};

const SORT_LABELS: Record<TLeaderboardSort, string> = {
  votes: STAT_LABELS.votes,
  rank: STAT_LABELS.bestDay,
  launches: STAT_LABELS.launches,
};

const YEAR_NAV_LABEL = 'Year';
const SORT_NAV_LABEL = 'Sort by';
const PERSONA_NAV_LABEL = 'Persona';
const ALL_PERSONAS_LABEL = 'All';
const GROUP_LABEL_CLASS = cn('mb-3', EYEBROW_CLASS);
const PERSONA_LABEL_CLASS = 'min-w-0 truncate';
const PERSONA_SHARE_CLASS = 'shrink-0 tabular-nums';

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
                  {...getPersonaDataProps(key)}
                  href={buildLeaderboardHref(year, { sort: filter.sort, persona: key })}
                  aria-current={isSelected ? 'true' : undefined}
                  className={getPersonaItemClass(isSelected)}
                >
                  <span className={PERSONA_ITEM_LABEL_CLASS}>
                    {!isSelected && <span aria-hidden='true' className={PERSONA_DOT_CLASS} />}
                    <span className={PERSONA_LABEL_CLASS}>{getPersonaLabel({ name })}</span>
                  </span>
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
