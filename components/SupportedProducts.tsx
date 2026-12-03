import React from 'react';
import { Heart, Zap, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

import {
  OUTLINE_PILL_CLASS,
  SLIDE_KICKER_CLASS,
  SLIDE_TITLE_CLASS,
} from '@/lib/story-styles';
import { getPersonaIconTileClass } from '@/lib/ui-block-styles';
import { cn } from '@/lib/utils';

const SUPPORTED_LABEL = 'Products supported (all time)';
const VERIFIED_LABEL = 'Verified all-time activity';

type SupportedProductsProps = {
  count: number;
};

const SUPPORT_TIERS = [
  { above: 1000, label: 'Legendary Hunter' },
  { above: 500, label: 'Elite Supporter' },
  { above: 100, label: 'Active Citizen' },
];
const BASE_TIER_LABEL = 'Growing Peer';
const HEART_ICON_SIZE = 48;
const ZAP_ICON_SIZE = 24;
const SHIELD_ICON_SIZE = 14;

const getTierLabel = (count: number): string =>
  SUPPORT_TIERS.find((tier) => count > tier.above)?.label ?? BASE_TIER_LABEL;

const SupportedProducts: React.FC<SupportedProductsProps> = ({ count }) => (
  <div className='text-center flex flex-col items-center justify-center space-y-10'>
    <motion.div
      animate={{ scale: [1, 1.1, 1] }}
      transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
      className='relative'
    >
      <div className={getPersonaIconTileClass('lg')}>
        <Heart
          className='text-persona fill-current'
          size={HEART_ICON_SIZE}
          strokeWidth={0}
        />
        <Zap
          className='absolute -top-1 -right-1 text-persona-ink'
          size={ZAP_ICON_SIZE}
          fill='currentColor'
        />
      </div>
    </motion.div>

    <div className='space-y-3'>
      <div className={SLIDE_KICKER_CLASS}>Community Karma</div>
      <h2 className={cn('text-display tabular-nums', SLIDE_TITLE_CLASS)}>
        {count.toLocaleString()}
      </h2>
      <div className='text-sm font-bold'>{SUPPORTED_LABEL}</div>
    </div>

    <div className='flex flex-col items-center gap-5'>
      <div className='h-px w-12 bg-current' />
      <div className='space-y-2'>
        <p className={SLIDE_KICKER_CLASS}>Your Maker Identity</p>
        <p className='inline-flex rounded-full bg-white px-4 py-1.5 text-lg font-extrabold text-persona-ink'>
          {getTierLabel(count)}
        </p>
      </div>

      <div className={OUTLINE_PILL_CLASS}>
        <ShieldCheck size={SHIELD_ICON_SIZE} aria-hidden='true' />
        <span className='text-[11px] font-bold'>{VERIFIED_LABEL}</span>
      </div>
    </div>
  </div>
);

export default SupportedProducts;
