import type { ReactNode } from 'react';

import { SLIDE_GAP_CLASS, SLIDE_KICKER_CLASS, SLIDE_SPACER_CLASS } from '@/lib/styles/story-styles';
import { getPersonaIconTileClass } from '@/lib/styles/ui-block-styles';
import { cn } from '@/lib/utils';

type TBigStatProps = {
  label: string;
  val: number | string;
  sub: string;
  icon: ReactNode;
  children?: ReactNode;
};

const BigStat = ({ label, val, sub, icon, children }: TBigStatProps) => (
  <div className='text-center'>
    <div className={cn(SLIDE_SPACER_CLASS, 'flex justify-center')}>
      <span className={getPersonaIconTileClass('sm')}>{icon}</span>
    </div>
    <div className={cn(SLIDE_KICKER_CLASS, SLIDE_GAP_CLASS)}>{label}</div>
    <div
      className={cn(
        'text-stat font-extrabold leading-none tracking-tighter tabular-nums',
        SLIDE_GAP_CLASS,
      )}
    >
      {val}
    </div>
    <div className='text-sm font-bold'>{sub}</div>
    {children}
  </div>
);

export default BigStat;
