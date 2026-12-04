import { Heart, ShieldCheck } from 'lucide-react';

import BigStat from '@/components/BigStat';
import { formatCount } from '@/lib/format-count';
import {
  OUTLINE_PILL_CLASS,
  RARITY_CHIP_CLASS,
  SLIDE_KICKER_CLASS,
} from '@/lib/styles/story-styles';
import { getSupportTierLabel } from '@/lib/support-tier';
import { PERSONA_ICON_SIZE_CLASS } from '@/lib/styles/ui-block-styles';
import { ICON_SIZE_PX } from '@/lib/styles/ui-styles';
import { cn } from '@/lib/utils';

type TSupportedProductsProps = {
  count: number;
};

const KICKER_LABEL = 'Community Karma';
const SUPPORTED_LABEL = 'Products supported (all time)';
const IDENTITY_LABEL = 'Your Maker Identity';
const VERIFIED_LABEL = 'Verified all-time activity';

const HEART_ICON_CLASS = cn(PERSONA_ICON_SIZE_CLASS.sm, 'fill-current');
const IDENTITY_CLASS = 'mt-slide-section flex flex-col items-center gap-3';
const TIER_CLASS = cn(RARITY_CHIP_CLASS, 'text-base font-extrabold');
const VERIFIED_CLASS = cn(OUTLINE_PILL_CLASS, 'text-label font-bold');

const SupportedProducts = ({ count }: TSupportedProductsProps) => (
  <BigStat
    label={KICKER_LABEL}
    val={formatCount(count)}
    sub={SUPPORTED_LABEL}
    icon={<Heart className={HEART_ICON_CLASS} aria-hidden='true' />}
  >
    <div className={IDENTITY_CLASS}>
      <p className={SLIDE_KICKER_CLASS}>{IDENTITY_LABEL}</p>
      <p className={TIER_CLASS}>{getSupportTierLabel(count)}</p>
      <p className={VERIFIED_CLASS}>
        <ShieldCheck size={ICON_SIZE_PX.sm} aria-hidden='true' />
        {VERIFIED_LABEL}
      </p>
    </div>
  </BigStat>
);

export default SupportedProducts;
