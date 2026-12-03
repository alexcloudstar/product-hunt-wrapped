import { ChevronDown } from 'lucide-react';
import { useId, useState } from 'react';

import {
  getLaunchListToggleLabel,
  getLaunchMetaLabel,
  LAUNCH_LIST_MUTED_CLASS,
  type LaunchRow,
} from '@/lib/launch-list';
import { TEXT_LINK_CLASS } from '@/lib/ui-styles';
import { cn } from '@/lib/utils';

type TLaunchListProps = {
  year: number;
  rows: LaunchRow[];
};

const BEST_DAY_LABEL = 'Best day';
const PRODUCT_LINK_CLASS =
  'break-words text-sm font-bold leading-snug text-white/90 underline-offset-4 transition-colors hover:text-white hover:underline';
const META_CLASS = cn('mt-1 text-xs font-bold tabular-nums', LAUNCH_LIST_MUTED_CLASS);
const BEST_DAY_LABEL_CLASS = cn(
  'mt-1 text-[8px] font-extrabold uppercase tracking-[0.15em]',
  LAUNCH_LIST_MUTED_CLASS
);
const EXTERNAL_LINK_REL = 'noopener noreferrer';

const getListLabel = (year: number): string => `${year} launches`;

const LaunchList = ({ year, rows }: TLaunchListProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const listId = useId();

  if (rows.length === 0) return null;

  return (
    <div className='mt-4'>
      <button
        type='button'
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={() => setIsOpen(wasOpen => !wasOpen)}
        className={cn(TEXT_LINK_CLASS, 'gap-1')}
      >
        {getLaunchListToggleLabel(rows.length, isOpen)}
        <ChevronDown
          aria-hidden='true'
          className={cn('size-3.5 transition-transform', isOpen && 'rotate-180')}
        />
      </button>

      <div id={listId} hidden={!isOpen}>
        {isOpen && (
          <ul aria-label={getListLabel(year)} className='mt-3'>
            {rows.map(row => (
              <li
                key={row.id}
                className='flex items-start justify-between gap-4 border-t border-white/8 py-3'
              >
                <div className='min-w-0'>
                  <a
                    href={row.url}
                    target='_blank'
                    rel={EXTERNAL_LINK_REL}
                    className={PRODUCT_LINK_CLASS}
                  >
                    {row.name}
                  </a>
                  <p className={META_CLASS}>{getLaunchMetaLabel(row)}</p>
                </div>
                {row.bestDayLabel && (
                  <div className='shrink-0 text-right'>
                    <div className='text-sm font-black tabular-nums'>{row.bestDayLabel}</div>
                    <div className={BEST_DAY_LABEL_CLASS}>{BEST_DAY_LABEL}</div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default LaunchList;
