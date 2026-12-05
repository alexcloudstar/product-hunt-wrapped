import Link from 'next/link';

import { WRAPPED_MARK_CLASS, WRAPPED_MARK_SQUARE_CLASS } from '@/lib/styles/ui-block-styles';
import { FOCUS_RING_CLASS } from '@/lib/styles/ui-styles';
import { cn } from '@/lib/utils';

type TWrappedMarkProps = {
  year: number;
  href?: string;
};

const HOME_LINK_CLASS = cn('self-start rounded-md', FOCUS_RING_CLASS);

const WrappedMark = ({ year, href }: TWrappedMarkProps) => {
  const mark = (
    <span className={WRAPPED_MARK_CLASS}>
      <span aria-hidden='true' className={WRAPPED_MARK_SQUARE_CLASS}>
        W
      </span>
      Wrapped {year}
    </span>
  );
  if (href === undefined) return mark;
  return (
    <Link href={href} className={HOME_LINK_CLASS}>
      {mark}
    </Link>
  );
};

export default WrappedMark;
