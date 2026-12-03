import {
  STAT_BOX_CLASS,
  STAT_GRID_CLASS,
  STAT_LABEL_CLASS,
  STAT_VALUE_CLASS,
} from '@/lib/ui-block-styles';

type TStat = {
  label: string;
  value: string;
};

type TStatGridProps = {
  stats: TStat[];
};

const StatGrid = ({ stats }: TStatGridProps) => (
  <div className={STAT_GRID_CLASS}>
    {stats.map((stat) => (
      <div key={stat.label} className={STAT_BOX_CLASS}>
        <span className={STAT_VALUE_CLASS}>{stat.value}</span>
        <span className={STAT_LABEL_CLASS}>{stat.label}</span>
      </div>
    ))}
  </div>
);

export default StatGrid;
