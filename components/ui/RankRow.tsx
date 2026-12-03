import type { ReactNode } from 'react';

import {
  RANK_ROW_BODY_CLASS,
  RANK_ROW_SUBTITLE_CLASS,
  RANK_ROW_TITLE_CLASS,
  getRankRowClass,
} from '@/lib/ui-block-styles';

type TRankRowProps = {
  leading: ReactNode;
  title: string;
  subtitle?: string;
  trailing?: ReactNode;
  isHighlighted?: boolean;
};

const RankRow = ({
  leading,
  title,
  subtitle,
  trailing,
  isHighlighted = false,
}: TRankRowProps) => (
  <div className={getRankRowClass(isHighlighted)}>
    {leading}
    <div className={RANK_ROW_BODY_CLASS}>
      <span className={RANK_ROW_TITLE_CLASS}>{title}</span>
      {subtitle && <span className={RANK_ROW_SUBTITLE_CLASS}>{subtitle}</span>}
    </div>
    {trailing}
  </div>
);

export default RankRow;
