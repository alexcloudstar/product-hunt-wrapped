import { motion } from 'framer-motion';
import Link from 'next/link';

import {
  getMarqueeDurationSeconds,
  isMarqueeCopy,
  NAME_MARQUEE_SECONDS_PER_ITEM,
  RECAP_MARQUEE_SECONDS_PER_ITEM,
  shouldAnimateMarquee,
} from '@/lib/marquee';
import { getPublicProfilePath } from '@/lib/profile-view';
import { FOCUS_RING_CLASS } from '@/lib/ui-styles';
import { cn } from '@/lib/utils';
import { WRAP_YEAR } from '@/lib/year';

type TUserMarqueeProps = {
  items: string[];
  reverse?: boolean;
};

const HIDDEN_TAB_INDEX = -1;
const MAKER_LINK_CLASS = cn('rounded-sm transition-colors hover:text-persona-ink', FOCUS_RING_CLASS);
const STATIC_ROW_CLASS = 'flex flex-wrap justify-center gap-x-10 gap-y-2 px-4';

const UserMarquee = ({ items, reverse = false }: TUserMarqueeProps) => {
  const shouldAnimate = shouldAnimateMarquee(items.length);
  const renderedItems = shouldAnimate ? [...items, ...items, ...items] : items;
  const duration = getMarqueeDurationSeconds(
    items.length,
    reverse ? RECAP_MARQUEE_SECONDS_PER_ITEM : NAME_MARQUEE_SECONDS_PER_ITEM
  );

  const renderedRow = renderedItems.map((item, i) => {
    const isCopy = isMarqueeCopy(i, items.length);
    return (
      <span
        key={i}
        aria-hidden={isCopy || undefined}
        className={cn(
          'flex items-center gap-10 font-extrabold uppercase tracking-widest',
          reverse ? 'text-4xl text-persona-ink/10' : 'text-xs text-persona-ink/70'
        )}
      >
        {!reverse && (
          <Link
            href={getPublicProfilePath(item)}
            tabIndex={isCopy ? HIDDEN_TAB_INDEX : undefined}
            className={MAKER_LINK_CLASS}
          >
            <span className='text-persona-ink'>@</span>
            {item}
          </Link>
        )}

        {reverse ? `${WRAP_YEAR} RECAP` : null}
        {!reverse && shouldAnimate && (
          <span className='h-1 w-1 rounded-full bg-persona-ink/20' />
        )}
      </span>
    );
  });

  return (
    <div className='relative flex overflow-hidden whitespace-nowrap border-y border-persona-ink/10 bg-white py-4'>
      {shouldAnimate ? (
        <motion.div
          key={duration}
          initial={{ x: reverse ? '-33.33%' : 0 }}
          animate={{ x: reverse ? 0 : '-33.33%' }}
          transition={{ duration, repeat: Infinity, ease: 'linear' }}
          className={cn('flex px-4', reverse ? 'gap-16' : 'gap-10')}
        >
          {renderedRow}
        </motion.div>
      ) : (
        <div className={cn('w-full', STATIC_ROW_CLASS)}>{renderedRow}</div>
      )}
    </div>
  );
};

export default UserMarquee;
