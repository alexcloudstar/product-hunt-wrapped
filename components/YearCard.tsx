import Image from 'next/image';
import type { ReactNode } from 'react';

import PersonaChip from '@/components/ui/PersonaChip';
import StatGrid, { type TStat } from '@/components/ui/StatGrid';
import { formatCount, formatRank } from '@/lib/format-count';
import { PERSONA_RING_CLASS } from '@/lib/styles/profile-styles';
import type { TYearCardModel } from '@/lib/profile-view';
import { STAT_LABELS } from '@/lib/copy/stat-labels';
import { CARD_CLASS, STAT_CAPTION_CLASS } from '@/lib/styles/ui-block-styles';
import { cn } from '@/lib/utils';
import {
  getStatVisibilityClass,
  getYearCardPaddingClass,
  getYearCardTitleClass,
  shouldRenderStat,
  type TYearCardVariant,
} from '@/lib/styles/year-card-layout';
import { getYearCardScopeProps } from '@/lib/year-card-persona';
import { getCompareLine } from '@/lib/year-compare';
import type { TYearSummary } from '@/lib/year-summary';

export type { TYearCardVariant };

type TYearCardProps = {
  model: TYearCardModel;
  variant: TYearCardVariant;
  action?: ReactNode;
  launchList?: ReactNode;
};

type TYearStat = { label: string; value: string; isFullOnly?: boolean };

const LOGO_SIZE_PX = 40;
const DECORATIVE_ALT = '';
const HIDDEN_VALUE_LABEL = '?';
const LAUNCHES_SO_FAR_LABEL = 'Launches so far';
const TEASE_HINT = 'Wrap it to reveal the rest.';

const HEADER_CLASS = 'flex items-start justify-between gap-4';
const YEAR_TITLE_CLASS = 'font-black italic tracking-tighter leading-none';
const LOGO_CLASS = 'size-10 shrink-0 rounded-xl object-cover';
const TEASED_COUNT_CLASS = 'mt-6 text-6xl font-black tracking-tighter leading-none';
const TEASED_CAPTION_CLASS = cn(STAT_CAPTION_CLASS, 'mt-1.5');
const TEASE_HINT_CLASS = 'text-xs text-persona-muted';
const COMPARE_LINE_CLASS = '-mt-1 mb-4 text-xs font-bold text-persona-muted';
const PERSONA_DESC_CLASS = 'mt-2 text-xs text-persona-muted';
const ACTION_CLASS = 'mt-5';

const TEASED_STATS: TYearStat[] = [
  { label: STAT_LABELS.upvotes, value: HIDDEN_VALUE_LABEL },
  { label: STAT_LABELS.bestDay, value: HIDDEN_VALUE_LABEL },
  { label: STAT_LABELS.persona, value: HIDDEN_VALUE_LABEL },
];

const getSummaryStats = (summary: TYearSummary): TYearStat[] => [
  { label: STAT_LABELS.launches, value: formatCount(summary.launches) },
  { label: STAT_LABELS.upvotes, value: formatCount(summary.upvotes) },
  { label: STAT_LABELS.comments, value: formatCount(summary.comments), isFullOnly: true },
  { label: STAT_LABELS.bestDay, value: formatRank(summary.bestDailyRank) },
  {
    label: STAT_LABELS.numberOnes,
    value: formatCount(summary.numberOneCount),
    isFullOnly: true,
  },
  { label: STAT_LABELS.yearRank, value: formatRank(summary.bestYearlyRank), isFullOnly: true },
];

const toGridStats = (stats: TYearStat[], variant: TYearCardVariant): TStat[] =>
  stats
    .filter(stat => shouldRenderStat(variant, stat.isFullOnly === true))
    .map(({ label, value, isFullOnly }) => ({
      label,
      value,
      className: getStatVisibilityClass(variant, isFullOnly === true),
    }));

const YearCard = ({ model, variant, action, launchList }: TYearCardProps) => {
  const { summary, persona, isCurrentYear, isTeased } = model;
  const logoUrl = isTeased ? null : summary.bestLaunchThumbnailUrl;

  return (
    <article
      className={cn(
        CARD_CLASS,
        '@container',
        getYearCardPaddingClass(variant),
        isCurrentYear && PERSONA_RING_CLASS,
      )}
      {...getYearCardScopeProps(model)}
    >
      <div className={HEADER_CLASS}>
        <h2 className={cn(YEAR_TITLE_CLASS, getYearCardTitleClass(variant))}>{summary.year}</h2>
        {logoUrl && (
          <Image
            src={logoUrl}
            alt={DECORATIVE_ALT}
            width={LOGO_SIZE_PX}
            height={LOGO_SIZE_PX}
            className={LOGO_CLASS}
          />
        )}
      </div>

      {isTeased ? (
        <>
          <div className={TEASED_COUNT_CLASS}>{formatCount(summary.launches)}</div>
          <div className={TEASED_CAPTION_CLASS}>{LAUNCHES_SO_FAR_LABEL}</div>
          <StatGrid stats={toGridStats(TEASED_STATS, variant)} variant='caption' />
          <p className={TEASE_HINT_CLASS}>{TEASE_HINT}</p>
        </>
      ) : (
        <>
          <StatGrid stats={toGridStats(getSummaryStats(summary), variant)} variant='caption' />
          {model.comparison && (
            <p className={COMPARE_LINE_CLASS}>{getCompareLine(model.comparison)}</p>
          )}
          {persona && (
            <div>
              <PersonaChip persona={persona.key} label={persona.name} />
              <p className={PERSONA_DESC_CLASS}>{persona.desc}</p>
            </div>
          )}
        </>
      )}

      {action && <div className={ACTION_CLASS}>{action}</div>}
      {launchList}
    </article>
  );
};

export default YearCard;
