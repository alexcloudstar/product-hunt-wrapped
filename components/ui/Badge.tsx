import { BADGE_CLASS, BADGE_RANK_CLASS } from '@/lib/styles/ui-block-styles';

type TBadgeProps = {
  rank: string;
  label: string;
};

const Badge = ({ rank, label }: TBadgeProps) => (
  <span className={BADGE_CLASS}>
    <span className={BADGE_RANK_CLASS}>{rank}</span>
    {label}
  </span>
);

export default Badge;
