import { MessageCircle } from 'lucide-react';

import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';
import StatGrid from '@/components/ui/StatGrid';
import { formatCount } from '@/lib/format-count';
import {
  LAUNCH_LOGO_CLASS,
  MAKER_PILL_CLASS,
  PAGE_MUTED_TEXT_CLASS,
  SOLID_PILL_CLASS,
  getLaunchInitial,
} from '@/lib/story-styles';
import { cn } from '@/lib/utils';
import { getLaunchYear, type Launch } from '@/lib/year-stats';

type TProductDetailProps = {
  product: Launch;
};

const LAUNCH_LABEL = 'Launch';
const DAILY_RANK_LABEL = 'Daily Rank';
const VOTES_LABEL = 'Votes';
const WEEKLY_LABEL = 'Weekly';
const COMMENTS_LABEL = 'Comments';
const MAKER_LABEL = 'Maker';
const COMMENT_ICON_SIZE = 14;

const getProductStats = (product: Launch) => [
  { label: VOTES_LABEL, value: formatCount(product.votesCount) },
  ...(product.weeklyRank !== null
    ? [{ label: WEEKLY_LABEL, value: `#${product.weeklyRank}` }]
    : []),
];

const ProductDetail = ({ product }: TProductDetailProps) => (
  <div className='flex flex-col items-center gap-4'>
    <Card className='w-full p-[clamp(1rem,5vw,1.5rem)] text-left'>
      <div className='flex items-start gap-3'>
        <span aria-hidden='true' className={LAUNCH_LOGO_CLASS}>
          {getLaunchInitial(product.name)}
        </span>
        <div className='min-w-0 flex-1'>
          <h3 className='text-2xl font-extrabold leading-tight tracking-tight break-words'>
            {product.name}
          </h3>
          <span className={cn('text-xs font-bold', PAGE_MUTED_TEXT_CLASS)}>
            {getLaunchYear(product)} Launch
          </span>
        </div>
        <span className={SOLID_PILL_CLASS}>{LAUNCH_LABEL}</span>
      </div>

      <div className='mt-5'>
        <StatGrid stats={getProductStats(product)} />
      </div>

      <div className='mt-4 flex items-center gap-2 border-t border-persona-ink/10 pt-4'>
        <span className='inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-persona-tint'>
          <MessageCircle size={COMMENT_ICON_SIZE} aria-hidden='true' />
        </span>
        <span className='text-sm font-extrabold tabular-nums'>
          {formatCount(product.commentsCount)}
        </span>
        <span className={cn('text-sm font-bold', PAGE_MUTED_TEXT_CLASS)}>
          {COMMENTS_LABEL}
        </span>
        <span aria-hidden='true' className={MAKER_PILL_CLASS}>
          {MAKER_LABEL}
        </span>
      </div>
    </Card>

    {product.dailyRank !== null && (
      <Badge rank={`#${product.dailyRank}`} label={DAILY_RANK_LABEL} />
    )}
  </div>
);

export default ProductDetail;
