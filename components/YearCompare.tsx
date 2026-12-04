import { ArrowDown, ArrowRight, ArrowUp, Minus, type LucideIcon } from 'lucide-react';

import {
  HIGHLIGHT_CLASS,
  PAGE_MUTED_TEXT_CLASS,
  SLIDE_GAP_CLASS,
  SLIDE_KICKER_CLASS,
  SLIDE_TITLE_CLASS,
  STORY_TREND_TEXT_CLASS,
} from '@/lib/story-styles';
import { CARD_CLASS } from '@/lib/ui-block-styles';
import { cn } from '@/lib/utils';
import {
  getHighlightMetrics,
  type Trend,
  type YearComparison,
} from '@/lib/year-compare';

type TYearCompareProps = {
  year: number;
  comparison: YearComparison;
};

const KICKER_LABEL = 'Year over year';
const TITLE_LABEL = 'Compared to';
const ARROW_SIZE = 18;
const SHIFT_ARROW_SIZE = 14;
const SHIFT_ARROW_CLASS = 'mr-1 inline align-text-bottom';

const TREND_ICON: Record<Trend, LucideIcon> = {
  up: ArrowUp,
  down: ArrowDown,
  flat: Minus,
};

const YearCompare = ({ year, comparison }: TYearCompareProps) => (
  <div className='text-center'>
    <div className={cn(SLIDE_KICKER_CLASS, SLIDE_GAP_CLASS, PAGE_MUTED_TEXT_CLASS)}>
      {KICKER_LABEL}
    </div>
    <h2 className={cn(SLIDE_TITLE_CLASS, 'text-3xl leading-tight')}>
      {TITLE_LABEL} <span className={HIGHLIGHT_CLASS}>{comparison.previousYear}</span>
    </h2>
    <p className={cn('mt-3 font-bold uppercase text-xs tracking-widest', PAGE_MUTED_TEXT_CLASS)}>
      {year} vs {comparison.previousYear}
    </p>

    <ul className='mt-slide-section space-y-3'>
      {getHighlightMetrics(comparison).map(metric => {
        const TrendIcon = TREND_ICON[metric.trend];
        return (
          <li
            key={metric.label}
            className={cn(
              CARD_CLASS,
              'flex items-center justify-between gap-4 px-5 py-3.5 text-left'
            )}
          >
            <div className='min-w-0'>
              <div className={cn('font-bold uppercase text-label tracking-widest', PAGE_MUTED_TEXT_CLASS)}>
                {metric.label}
              </div>
              <div className='mt-1 text-3xl font-extrabold leading-none tracking-tight tabular-nums break-words'>
                {metric.value}
              </div>
            </div>
            <div
              className={cn(
                'flex shrink-0 items-center gap-1.5 text-sm font-black',
                STORY_TREND_TEXT_CLASS[metric.trend]
              )}
            >
              <TrendIcon size={ARROW_SIZE} strokeWidth={3} aria-hidden />
              {metric.change}
            </div>
          </li>
        );
      })}
    </ul>

    {comparison.personaShift && (
      <p
        className={cn(
          'mt-slide-note font-bold text-sm',
          PAGE_MUTED_TEXT_CLASS
        )}
      >
        {comparison.personaShift.lead}{' '}
        {comparison.personaShift.hasChanged && (
          <ArrowRight
            size={SHIFT_ARROW_SIZE}
            strokeWidth={3}
            aria-hidden='true'
            className={SHIFT_ARROW_CLASS}
          />
        )}
        <span className='font-black text-persona-ink'>{comparison.personaShift.name}</span>
      </p>
    )}
  </div>
);

export default YearCompare;
