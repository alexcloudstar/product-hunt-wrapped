import {
  STAT_BOX_CLASS,
  STAT_BOX_WIDE_CLASS,
  STAT_GRID_CLASS,
  STAT_LABEL_CLASS,
  STAT_VALUE_CLASS,
} from '@/lib/ui-block-styles';
import { cn } from '@/lib/utils';

const MAX_HALF_WIDTH_VALUE_LENGTH = 6;

type TStat = {
  label: string;
  value: string;
};

type TStatGridProps = {
  stats: TStat[];
};

const StatGrid = ({ stats }: TStatGridProps) => (
  <dl className={STAT_GRID_CLASS}>
    {stats.map((stat) => (
      <div
        key={stat.label}
        className={cn(
          STAT_BOX_CLASS,
          'flex flex-col-reverse',
          stat.value.length > MAX_HALF_WIDTH_VALUE_LENGTH && STAT_BOX_WIDE_CLASS
        )}
      >
        <dt className={STAT_LABEL_CLASS}>{stat.label}</dt>
        <dd className={STAT_VALUE_CLASS}>{stat.value}</dd>
      </div>
    ))}
  </dl>
);

export default StatGrid;
