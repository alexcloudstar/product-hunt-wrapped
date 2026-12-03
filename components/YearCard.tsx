import Image from 'next/image';
import type { ReactNode } from 'react';

import PersonaChip from '@/components/ui/PersonaChip';
import { getPersonaDataProps } from '@/lib/persona-theme';
import {
  PERSONA_RING_CLASS,
  SECONDARY_TEXT_CLASS,
  STAT_CAPTION_CLASS,
} from '@/lib/profile-styles';
import { STAT_GRID_CLASS } from '@/lib/profile-ui';
import type { YearCardModel } from '@/lib/profile-view';
import { CARD_CLASS } from '@/lib/ui-block-styles';
import { cn } from '@/lib/utils';
import { getYearCardPersona } from '@/lib/year-card-persona';
import { getCompareLine } from '@/lib/year-compare';
import type { YearSummary } from '@/lib/year-summary';

export type YearCardVariant = 'compact' | 'full';

type TYearCardProps = {
  model: YearCardModel;
  variant: YearCardVariant;
  action?: ReactNode;
  launchList?: ReactNode;
};

type YearStat = { label: string; value: string };

const LOGO_SIZE = 40;
const NO_VALUE_LABEL = '-';
const HIDDEN_VALUE_LABEL = '?';
const LAUNCHES_SO_FAR_LABEL = 'Launches so far';
const TEASE_HINT = 'Wrap it to reveal the rest.';
const STAT_LABELS = {
  launches: 'Launches',
  upvotes: 'Upvotes',
  comments: 'Comments',
  bestDay: 'Best day',
  numberOnes: '#1 finishes',
  yearRank: 'Year rank',
  persona: 'Persona',
};

const countFormatter = new Intl.NumberFormat('en-US');

const formatCount = (count: number): string => countFormatter.format(count);

const formatRank = (rank: number | null): string =>
  rank === null ? NO_VALUE_LABEL : `#${rank}`;

const TEASED_STATS: YearStat[] = [
  { label: STAT_LABELS.upvotes, value: HIDDEN_VALUE_LABEL },
  { label: STAT_LABELS.bestDay, value: HIDDEN_VALUE_LABEL },
  { label: STAT_LABELS.persona, value: HIDDEN_VALUE_LABEL },
];

const getSummaryStats = (
  summary: YearSummary,
  variant: YearCardVariant
): YearStat[] => {
  const compactStats = [
    { label: STAT_LABELS.launches, value: formatCount(summary.launches) },
    { label: STAT_LABELS.upvotes, value: formatCount(summary.upvotes) },
    { label: STAT_LABELS.bestDay, value: formatRank(summary.bestDailyRank) },
  ];
  if (variant === 'compact') return compactStats;

  return [
    compactStats[0],
    compactStats[1],
    { label: STAT_LABELS.comments, value: formatCount(summary.comments) },
    compactStats[2],
    { label: STAT_LABELS.numberOnes, value: formatCount(summary.numberOneCount) },
    { label: STAT_LABELS.yearRank, value: formatRank(summary.bestYearlyRank) },
  ];
};

type TStatGridProps = {
  stats: YearStat[];
};

const StatGrid = ({ stats }: TStatGridProps) => (
  <dl className={STAT_GRID_CLASS}>
    {stats.map(stat => (
      <div key={stat.label} className='flex flex-col-reverse min-w-0'>
        <dt className={STAT_CAPTION_CLASS}>{stat.label}</dt>
        <dd className='font-black text-lg tracking-tight break-words'>
          {stat.value}
        </dd>
      </div>
    ))}
  </dl>
);

const YearCard = ({ model, variant, action, launchList }: TYearCardProps) => {
  const { summary, persona, isCurrentYear, isTeased } = model;
  const isFull = variant === 'full';
  const logoUrl = isTeased ? null : summary.bestLaunchThumbnailUrl;

  return (
    <article
      className={cn(
        CARD_CLASS,
        '@container p-5',
        isFull && 'p-6',
        isCurrentYear && PERSONA_RING_CLASS
      )}
      {...getPersonaDataProps(getYearCardPersona(model))}
    >
      <div className='flex items-start justify-between gap-4'>
        <h2
          className={cn(
            'font-black italic tracking-tighter leading-none',
            isFull ? 'text-4xl @xl:text-5xl' : 'text-3xl'
          )}
        >
          {summary.year}
        </h2>
        {logoUrl && (
          <Image
            src={logoUrl}
            alt=''
            width={LOGO_SIZE}
            height={LOGO_SIZE}
            unoptimized
            className='size-10 shrink-0 rounded-xl'
          />
        )}
      </div>

      {isTeased ? (
        <>
          <div className='mt-6 text-6xl font-black tracking-tighter leading-none'>
            {formatCount(summary.launches)}
          </div>
          <div className={cn(STAT_CAPTION_CLASS, 'mt-1.5')}>
            {LAUNCHES_SO_FAR_LABEL}
          </div>
          <StatGrid stats={TEASED_STATS} />
          <p className={cn('text-xs', SECONDARY_TEXT_CLASS)}>{TEASE_HINT}</p>
        </>
      ) : (
        <>
          <StatGrid stats={getSummaryStats(summary, variant)} />
          {model.comparison && (
            <p className={cn('-mt-1 mb-4 text-xs font-bold', SECONDARY_TEXT_CLASS)}>
              {getCompareLine(model.comparison)}
            </p>
          )}
          {persona && (
            <div>
              <PersonaChip persona={persona.key} label={persona.name} />
              <p className={cn('mt-2 text-xs', SECONDARY_TEXT_CLASS)}>{persona.desc}</p>
            </div>
          )}
        </>
      )}

      {action && <div className='mt-5'>{action}</div>}
      {launchList}
    </article>
  );
};

export default YearCard;
