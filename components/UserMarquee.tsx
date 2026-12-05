import { motion } from 'framer-motion';
import Link from 'next/link';

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import {
  getMarqueeDurationSeconds,
  isMarqueeCopy,
  NAME_MARQUEE_SECONDS_PER_ITEM,
  RECAP_MARQUEE_SECONDS_PER_ITEM,
} from '@/lib/marquee';
import { getMarqueeLayout } from '@/lib/marquee-layout';
import { getPublicProfilePath } from '@/lib/profile-view';
import { FOCUS_RING_CLASS } from '@/lib/styles/ui-styles';
import { cn } from '@/lib/utils';
import { WRAP_YEAR } from '@/lib/year';

type TUserMarqueeProps = {
  items: string[];
  isReversed?: boolean;
};

const HIDDEN_TAB_INDEX = -1;
const LOOP_COPY_COUNT = 3;
const SINGLE_RECAP_COUNT = 1;
const RECAP_LABEL = `${WRAP_YEAR} RECAP`;
const HANDLE_PREFIX = '@';
const MAKER_LINK_CLASS = cn(
  'rounded-sm transition-colors hover:text-persona-ink',
  FOCUS_RING_CLASS,
);
const STATIC_ROW_CLASS = 'flex flex-wrap justify-center gap-x-10 gap-y-2 px-4';
const CLIPPED_ROW_CLASS = 'flex w-full justify-center px-4';
const ANIMATED_ROW_CLASS = 'flex px-4';
const MARQUEE_FRAME_CLASS =
  'relative flex overflow-hidden whitespace-nowrap border-y border-persona-ink/10 bg-white py-4';
const ITEM_BASE_CLASS = 'flex items-center gap-10 font-extrabold uppercase tracking-widest';
const NAME_ITEM_CLASS = 'text-xs text-persona-muted';
const RECAP_ITEM_CLASS = 'text-4xl text-persona-ink/10';
const NAME_ROW_GAP_CLASS = 'gap-10';
const RECAP_ROW_GAP_CLASS = 'gap-16';
const HANDLE_PREFIX_CLASS = 'text-persona-ink';
const SEPARATOR_DOT_CLASS = 'size-1 rounded-full bg-persona-ink/20';
const MARQUEE_LOOP_OFFSET = '-33.33%';
const MARQUEE_START_OFFSET = 0;
const MARQUEE_EASE = 'linear';

const UserMarquee = ({ items, isReversed = false }: TUserMarqueeProps) => {
  const layout = getMarqueeLayout({
    itemCount: items.length,
    isReducedMotion: usePrefersReducedMotion(),
    isDecorative: isReversed,
  });
  const isAnimated = layout === 'animated';
  const rowGapClass = isReversed ? RECAP_ROW_GAP_CLASS : NAME_ROW_GAP_CLASS;
  const renderedItems = isAnimated
    ? Array.from({ length: LOOP_COPY_COUNT }, () => items).flat()
    : isReversed && layout === 'wrapped'
      ? items.slice(0, SINGLE_RECAP_COUNT)
      : items;
  const duration = getMarqueeDurationSeconds(
    items.length,
    isReversed ? RECAP_MARQUEE_SECONDS_PER_ITEM : NAME_MARQUEE_SECONDS_PER_ITEM,
  );

  const renderedRow = renderedItems.map((item, i) => {
    const isCopy = isMarqueeCopy(i, items.length);
    return (
      <span
        key={i}
        aria-hidden={isCopy || undefined}
        className={cn(ITEM_BASE_CLASS, isReversed ? RECAP_ITEM_CLASS : NAME_ITEM_CLASS)}
      >
        {isReversed ? (
          RECAP_LABEL
        ) : (
          <Link
            href={getPublicProfilePath(item)}
            tabIndex={isCopy ? HIDDEN_TAB_INDEX : undefined}
            className={MAKER_LINK_CLASS}
          >
            <span className={HANDLE_PREFIX_CLASS}>{HANDLE_PREFIX}</span>
            {item}
          </Link>
        )}
        {!isReversed && isAnimated && <span className={SEPARATOR_DOT_CLASS} />}
      </span>
    );
  });

  return (
    <div className={MARQUEE_FRAME_CLASS}>
      {isAnimated && (
        <motion.div
          key={duration}
          initial={{ x: isReversed ? MARQUEE_LOOP_OFFSET : MARQUEE_START_OFFSET }}
          animate={{ x: isReversed ? MARQUEE_START_OFFSET : MARQUEE_LOOP_OFFSET }}
          transition={{ duration, repeat: Infinity, ease: MARQUEE_EASE }}
          className={cn(ANIMATED_ROW_CLASS, rowGapClass)}
        >
          {renderedRow}
        </motion.div>
      )}
      {layout === 'wrapped' && <div className={cn('w-full', STATIC_ROW_CLASS)}>{renderedRow}</div>}
      {layout === 'clipped' && (
        <div className={cn(CLIPPED_ROW_CLASS, rowGapClass)}>{renderedRow}</div>
      )}
    </div>
  );
};

export default UserMarquee;
