import { Globe } from 'lucide-react';

import LaunchLogo from '@/components/LaunchLogo';
import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';
import RankRow from '@/components/ui/RankRow';
import UpvoteBox from '@/components/ui/UpvoteBox';
import { formatCount } from '@/lib/format-count';
import { GLOBAL_YEARLY_RANK_LABEL, NO_RANK_LABEL, getRankHeadline } from '@/lib/story-rank';
import { PAGE_KICKER_CLASS, SLIDE_SPACER_CLASS } from '@/lib/styles/story-styles';
import { PERSONA_ICON_SIZE_CLASS, getPersonaIconTileClass } from '@/lib/styles/ui-block-styles';
import { cn } from '@/lib/utils';
import type { TLaunch } from '@/lib/year-stats';

type TRankSlideProps = {
  bestLaunch: TLaunch | null;
};

const RANK_VALUE_CLASS = 'text-rank font-extrabold tracking-tighter tabular-nums';

const RankSlide = ({ bestLaunch }: TRankSlideProps) => {
  const headline = getRankHeadline(bestLaunch);

  return (
    <div className='text-center'>
      <div className={cn(SLIDE_SPACER_CLASS, 'flex justify-center')}>
        <span className={cn(getPersonaIconTileClass('lg'), 'motion-safe:animate-pulse')}>
          <Globe className={PERSONA_ICON_SIZE_CLASS.lg} aria-hidden='true' />
        </span>
      </div>
      <div className={RANK_VALUE_CLASS}>{headline.rank}</div>
      <div className={cn(PAGE_KICKER_CLASS, 'mt-5')}>
        {headline.label} ({bestLaunch?.name ?? NO_RANK_LABEL})
      </div>
      {bestLaunch && (
        <Card className='mt-6 text-left'>
          <RankRow
            leading={<LaunchLogo name={bestLaunch.name} />}
            title={bestLaunch.name}
            subtitle={bestLaunch.tagline}
            trailing={<UpvoteBox count={formatCount(bestLaunch.votesCount)} isActive />}
          />
        </Card>
      )}
      {headline.secondaryRank && (
        <div className='mt-4'>
          <Badge rank={headline.secondaryRank} label={GLOBAL_YEARLY_RANK_LABEL} />
        </div>
      )}
    </div>
  );
};

export default RankSlide;
