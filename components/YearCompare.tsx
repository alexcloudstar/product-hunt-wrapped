import { ArrowDown, ArrowUp, Minus, type LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';
import {
  COMPARE_MUTED_TEXT_CLASS,
  getHighlightMetrics,
  TREND_TEXT_CLASS,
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

const TREND_ICON: Record<Trend, LucideIcon> = {
  up: ArrowUp,
  down: ArrowDown,
  flat: Minus,
};

const YearCompare = ({ year, comparison }: TYearCompareProps) => (
  <div className='text-center'>
    <div className='text-ph font-black uppercase tracking-[0.4em] text-[10px] mb-[clamp(0.75rem,3dvh,1.25rem)]'>
      {KICKER_LABEL}
    </div>
    <h2 className='text-3xl font-black italic uppercase leading-none tracking-tighter'>
      {TITLE_LABEL} <span className='text-ph'>{comparison.previousYear}</span>
    </h2>
    <p className={cn('mt-3 font-bold uppercase text-xs tracking-widest', COMPARE_MUTED_TEXT_CLASS)}>
      {year} vs {comparison.previousYear}
    </p>

    <ul className='mt-[clamp(1.25rem,5dvh,2.5rem)] space-y-4'>
      {getHighlightMetrics(comparison).map(metric => {
        const TrendIcon = TREND_ICON[metric.trend];
        return (
          <li
            key={metric.label}
            className='flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 px-5 py-3.5 text-left'
          >
            <div className='min-w-0'>
              <div className={cn('font-bold uppercase text-[10px] tracking-widest', COMPARE_MUTED_TEXT_CLASS)}>
                {metric.label}
              </div>
              <div className='mt-1 text-3xl font-black leading-none tracking-tight break-words'>
                {metric.value}
              </div>
            </div>
            <div
              className={cn(
                'flex shrink-0 items-center gap-1.5 text-sm font-black',
                TREND_TEXT_CLASS[metric.trend]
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
          'mt-[clamp(1rem,4dvh,2rem)] font-black uppercase text-sm tracking-widest',
          COMPARE_MUTED_TEXT_CLASS
        )}
      >
        {comparison.personaShift.lead}{' '}
        <span className='text-ph'>{comparison.personaShift.name}</span>
      </p>
    )}
  </div>
);

export default YearCompare;
