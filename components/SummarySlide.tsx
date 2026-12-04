import { Rocket } from 'lucide-react';

import BigStat from '@/components/BigStat';
import LaunchLogo from '@/components/LaunchLogo';
import RankRow from '@/components/ui/RankRow';
import UpvoteBox from '@/components/ui/UpvoteBox';
import { formatCount } from '@/lib/format-count';
import { CARD_CLASS, PERSONA_ICON_SIZE_CLASS } from '@/lib/styles/ui-block-styles';
import { cn } from '@/lib/utils';
import type { TYearStats } from '@/lib/year-stats';

type TSummarySlideProps = {
  stats: TYearStats;
  year: number;
};

const SUMMARY_STACK_LIMIT = 3;
const SUMMARY_STACK_TILT_CLASSES = ['-rotate-2', 'rotate-tilt', '-rotate-1'];
const SUMMARY_SUB_LABEL = 'Products Launched';
const SUMMARY_LIST_CLASS = 'mt-slide-list flex flex-col gap-2 text-left';

const getSummaryLabel = (year: number) => `The ${year} Summary`;

const SummarySlide = ({ stats, year }: TSummarySlideProps) => (
  <BigStat
    label={getSummaryLabel(year)}
    val={stats.launchCount}
    sub={SUMMARY_SUB_LABEL}
    icon={<Rocket className={PERSONA_ICON_SIZE_CLASS.sm} aria-hidden='true' />}
  >
    {stats.launches.length > 0 && (
      <ul className={SUMMARY_LIST_CLASS}>
        {stats.launches.slice(0, SUMMARY_STACK_LIMIT).map((launch, index) => (
          <li key={launch.id} className={cn(CARD_CLASS, SUMMARY_STACK_TILT_CLASSES[index])}>
            <RankRow
              leading={<LaunchLogo name={launch.name} />}
              title={launch.name}
              trailing={<UpvoteBox count={formatCount(launch.votesCount)} />}
            />
          </li>
        ))}
      </ul>
    )}
  </BigStat>
);

export default SummarySlide;
