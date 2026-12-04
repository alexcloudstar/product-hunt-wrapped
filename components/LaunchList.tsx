import { ChevronDown } from 'lucide-react';
import { useId, useState } from 'react';

import { getLaunchListToggleLabel, getLaunchMetaLabel, type TLaunchRow } from '@/lib/launch-list';
import { STAT_LABELS } from '@/lib/copy/stat-labels';
import { STAT_CAPTION_CLASS } from '@/lib/styles/ui-block-styles';
import { TEXT_LINK_CLASS } from '@/lib/styles/ui-styles';
import { cn } from '@/lib/utils';

type TLaunchListProps = {
  year: number;
  rows: TLaunchRow[];
};

const PRODUCT_LINK_CLASS =
  'break-words text-sm font-bold leading-snug text-persona-ink underline-offset-4 decoration-persona transition-colors hover:underline';
const META_CLASS = 'mt-1 text-xs font-bold tabular-nums text-persona-muted';
const BEST_DAY_LABEL_CLASS = cn('mt-1', STAT_CAPTION_CLASS);
const EXTERNAL_LINK_REL = 'noopener noreferrer';
const LAUNCH_LIST_CLASS = 'mt-4';
const TOGGLE_CLASS = cn(TEXT_LINK_CLASS, 'gap-1');
const CHEVRON_CLASS = 'size-3.5 transition-transform';
const CHEVRON_OPEN_CLASS = 'rotate-180';
const LIST_CLASS = 'mt-3';
const ROW_CLASS = 'flex items-start justify-between gap-4 border-t border-persona-ink/10 py-3';
const ROW_BODY_CLASS = 'min-w-0';
const BEST_DAY_CLASS = 'shrink-0 text-right';
const BEST_DAY_VALUE_CLASS = 'text-sm font-black tabular-nums';

const getListLabel = (year: number): string => `${year} launches`;

const LaunchList = ({ year, rows }: TLaunchListProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const listId = useId();

  if (rows.length === 0) return null;

  return (
    <div className={LAUNCH_LIST_CLASS}>
      <button
        type='button'
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={() => setIsOpen(wasOpen => !wasOpen)}
        className={TOGGLE_CLASS}
      >
        {getLaunchListToggleLabel(rows.length, isOpen)}
        <ChevronDown
          aria-hidden='true'
          className={cn(CHEVRON_CLASS, isOpen && CHEVRON_OPEN_CLASS)}
        />
      </button>

      <div id={listId} hidden={!isOpen}>
        {isOpen && (
          <ul aria-label={getListLabel(year)} className={LIST_CLASS}>
            {rows.map(row => (
              <li key={row.id} className={ROW_CLASS}>
                <div className={ROW_BODY_CLASS}>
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
                  <div className={BEST_DAY_CLASS}>
                    <div className={BEST_DAY_VALUE_CLASS}>{row.bestDayLabel}</div>
                    <div className={BEST_DAY_LABEL_CLASS}>{STAT_LABELS.bestDay}</div>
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
