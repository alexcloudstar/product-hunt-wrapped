import { ChevronDown } from 'lucide-react';
import { useId, useState } from 'react';

import { formatCount } from '@/lib/format-count';
import { getLaunchListToggleLabel, type LaunchRow } from '@/lib/launch-list';
import { TEXT_LINK_CLASS } from '@/lib/ui-styles';
import { cn } from '@/lib/utils';

type TLaunchListProps = {
  year: number;
  rows: LaunchRow[];
};

const COLUMN_LABELS = {
  launch: 'Launch',
  upvotes: 'Upvotes',
  comments: 'Comments',
  bestDay: 'Best day',
};
const HEADER_CELL_CLASS =
  'pb-1.5 text-right text-[8px] font-extrabold uppercase tracking-[0.08em] text-white/35';
const NUMBER_CELL_CLASS = 'py-1.5 pl-1 text-right text-xs font-bold tabular-nums';
const PRODUCT_LINK_CLASS =
  'break-words text-xs font-bold text-white/85 underline underline-offset-4 decoration-white/20 transition-colors hover:text-white';
const EXTERNAL_LINK_REL = 'noopener noreferrer';

const LaunchList = ({ year, rows }: TLaunchListProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const listId = useId();

  if (rows.length === 0) return null;

  return (
    <div className='mt-3'>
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
          <table className='mt-2 w-full table-fixed border-collapse'>
            <caption className='sr-only'>{`${year} launches`}</caption>
            <thead>
              <tr>
                <th scope='col' className={cn(HEADER_CELL_CLASS, 'text-left')}>
                  {COLUMN_LABELS.launch}
                </th>
                <th scope='col' className={cn(HEADER_CELL_CLASS, 'w-12')}>
                  {COLUMN_LABELS.upvotes}
                </th>
                <th scope='col' className={cn(HEADER_CELL_CLASS, 'w-14')}>
                  {COLUMN_LABELS.comments}
                </th>
                <th scope='col' className={cn(HEADER_CELL_CLASS, 'w-12')}>
                  {COLUMN_LABELS.bestDay}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map(row => (
                <tr key={row.id} className='border-t border-white/8 align-top'>
                  <th scope='row' className='py-1.5 pr-1 text-left font-normal'>
                    <a
                      href={row.url}
                      target='_blank'
                      rel={EXTERNAL_LINK_REL}
                      className={PRODUCT_LINK_CLASS}
                    >
                      {row.name}
                    </a>
                  </th>
                  <td className={NUMBER_CELL_CLASS}>{formatCount(row.upvotes)}</td>
                  <td className={NUMBER_CELL_CLASS}>{formatCount(row.comments)}</td>
                  <td className={NUMBER_CELL_CLASS}>{row.bestDayLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default LaunchList;
