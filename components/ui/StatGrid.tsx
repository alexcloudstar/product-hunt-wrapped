import { getStatGridStyle, type TStatGridVariant } from '@/lib/styles/ui-block-styles';
import { cn } from '@/lib/utils';

const MAX_HALF_WIDTH_VALUE_LENGTH = 6;

export type TStat = {
  label: string;
  value: string;
  className?: string;
};

type TStatGridProps = {
  stats: TStat[];
  variant?: TStatGridVariant;
};

const StatGrid = ({ stats, variant = 'boxed' }: TStatGridProps) => {
  const style = getStatGridStyle(variant);

  return (
    <dl className={style.grid}>
      {stats.map(stat => (
        <div
          key={stat.label}
          className={cn(
            style.item,
            stat.value.length > MAX_HALF_WIDTH_VALUE_LENGTH && style.wideItem,
            stat.className,
          )}
        >
          <dt className={style.label}>{stat.label}</dt>
          <dd className={style.value}>{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
};

export default StatGrid;
