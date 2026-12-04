import { MessageCircle } from 'lucide-react';

import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';
import StatGrid, { type TStat } from '@/components/ui/StatGrid';
import { formatCount, formatRank } from '@/lib/format-count';
import { STAT_LABELS } from '@/lib/copy/stat-labels';
import {
  LAUNCH_LOGO_CLASS,
  MAKER_PILL_CLASS,
  SOLID_PILL_CLASS,
  getLaunchInitial,
} from '@/lib/styles/story-styles';
import { ICON_SIZE_PX } from '@/lib/styles/ui-styles';
import { getLaunchYear, type TLaunch } from '@/lib/year-stats';

type TProductDetailProps = {
  product: TLaunch;
};

const LAUNCH_LABEL = 'Launch';
const DAILY_RANK_LABEL = 'Daily Rank';
const WEEKLY_LABEL = 'Weekly';
const MAKER_LABEL = 'Maker';

const DETAIL_CLASS = 'flex flex-col items-center gap-4';
const DETAIL_CARD_CLASS = 'w-full p-card-pad text-left';
const HEADER_CLASS = 'flex items-start gap-3';
const TITLE_BLOCK_CLASS = 'min-w-0 flex-1';
const TITLE_CLASS = 'text-2xl font-extrabold leading-tight tracking-tight break-words';
const LAUNCH_YEAR_CLASS = 'text-xs font-bold text-persona-muted';
const STATS_CLASS = 'mt-5';
const COMMENTS_ROW_CLASS = 'mt-4 flex items-center gap-2 border-t border-persona-ink/10 pt-4';
const COMMENT_ICON_TILE_CLASS =
  'inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-persona-tint';
const COMMENT_COUNT_CLASS = 'text-sm font-extrabold tabular-nums';
const COMMENT_LABEL_CLASS = 'text-sm font-bold text-persona-muted';

const getLaunchYearLabel = (product: TLaunch): string =>
  `${getLaunchYear(product)} ${LAUNCH_LABEL}`;

const getProductStats = (product: TLaunch): TStat[] => [
  { label: STAT_LABELS.votes, value: formatCount(product.votesCount) },
  ...(product.weeklyRank !== null
    ? [{ label: WEEKLY_LABEL, value: formatRank(product.weeklyRank) }]
    : []),
];

const ProductDetail = ({ product }: TProductDetailProps) => (
  <div className={DETAIL_CLASS}>
    <Card className={DETAIL_CARD_CLASS}>
      <div className={HEADER_CLASS}>
        <span aria-hidden='true' className={LAUNCH_LOGO_CLASS}>
          {getLaunchInitial(product.name)}
        </span>
        <div className={TITLE_BLOCK_CLASS}>
          <h3 className={TITLE_CLASS}>{product.name}</h3>
          <span className={LAUNCH_YEAR_CLASS}>{getLaunchYearLabel(product)}</span>
        </div>
        <span className={SOLID_PILL_CLASS}>{LAUNCH_LABEL}</span>
      </div>

      <div className={STATS_CLASS}>
        <StatGrid stats={getProductStats(product)} />
      </div>

      <div className={COMMENTS_ROW_CLASS}>
        <span className={COMMENT_ICON_TILE_CLASS}>
          <MessageCircle size={ICON_SIZE_PX.sm} aria-hidden='true' />
        </span>
        <span className={COMMENT_COUNT_CLASS}>{formatCount(product.commentsCount)}</span>
        <span className={COMMENT_LABEL_CLASS}>{STAT_LABELS.comments}</span>
        <span aria-hidden='true' className={MAKER_PILL_CLASS}>
          {MAKER_LABEL}
        </span>
      </div>
    </Card>

    {product.dailyRank !== null && (
      <Badge rank={formatRank(product.dailyRank)} label={DAILY_RANK_LABEL} />
    )}
  </div>
);

export default ProductDetail;
