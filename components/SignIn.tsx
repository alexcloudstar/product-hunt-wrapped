'use client';

import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import RoadmapCta from '@/components/RoadmapCta';
import SignInButton from '@/components/SignInButton';
import TrustList from '@/components/TrustList';
import Card from '@/components/ui/Card';
import WrappedMark from '@/components/ui/WrappedMark';
import { CURRENT_LEADERBOARD_PATH } from '@/lib/leaderboard-links';
import type { TMarqueeMakers } from '@/lib/marquee';
import { FADE_HIDDEN, FADE_SHOWN } from '@/lib/motion/motion-config';
import {
  ACCENT_HIGHLIGHT_CLASS,
  AFFILIATION_NOTE,
  AFFILIATION_NOTE_CLASS,
  EYEBROW_CLASS,
  PUBLIC_SCREEN_CLASS,
} from '@/lib/styles/public-screen-styles';
import { FOCUS_RING_CLASS, ICON_SIZE_PX } from '@/lib/styles/ui-styles';
import { cn } from '@/lib/utils';
import { WRAP_YEAR } from '@/lib/year';

import UserMarquee from './UserMarquee';

type TSignInProps = {
  topMakers: TMarqueeMakers | null;
  loginPath: string;
};

const TOP_MAKERS_LABEL = 'Top makers';
const SEE_LEADERBOARD_LABEL = 'See the leaderboard';
const HEADLINE_LEAD = 'Find Your';
const HEADLINE_ACCENT = 'Rank.';
const BADGE_URL =
  'https://www.producthunt.com/products/product-hunt-wrapped-2025?embed=true&utm_source=badge-top-post-badge&utm_medium=badge&utm_campaign=badge-product-hunt-wrapped-2026';
const BADGE_IMAGE_URL =
  'https://api.producthunt.com/widgets/embed-image/v1/top-post-badge.svg?post_id=1343153&theme=light&period=daily&t=1798445463038';
const BADGE_ALT =
  'Product Hunt Wrapped 2026 - Your year as a maker on Product Hunt, as a story | Product Hunt';
const BADGE_WIDTH_PX = 250;
const BADGE_HEIGHT_PX = 54;

const SCREEN_CLASS = cn(
  PUBLIC_SCREEN_CLASS,
  'relative flex flex-col items-center justify-between gap-10 overflow-hidden sm:gap-16',
);
const TOP_SECTION_CLASS = 'w-full pt-6 sm:pt-8';
const HEADER_CLASS = 'mb-6 flex justify-center px-6 sm:mb-8';
const TOP_MAKERS_HEADING_CLASS = cn('mb-4 text-center', EYEBROW_CLASS);
const LEADERBOARD_LINK_ROW_CLASS = 'mt-2 flex justify-center';
const LEADERBOARD_LINK_CLASS = cn(
  'group inline-flex items-center gap-2 rounded-md py-2 text-xs font-bold text-persona-muted transition-colors hover:text-persona-ink',
  FOCUS_RING_CLASS,
);
const LEADERBOARD_ARROW_CLASS = 'text-persona transition-transform group-hover:translate-x-1';
const MAIN_SECTION_CLASS = 'w-full max-w-md space-y-8 px-6 sm:space-y-10 sm:px-8';
const HERO_CLASS = 'space-y-5 text-center';
const BADGE_LINK_CLASS = cn('flex items-center justify-center rounded-md', FOCUS_RING_CLASS);
const HEADLINE_CLASS = 'text-6xl font-extrabold leading-title tracking-tighter';
const SIGN_IN_CARD_CLASS = 'space-y-5 p-5';
const FOOTER_CLASS = 'w-full space-y-4 pb-safe-bottom';

const SignIn = ({ topMakers, loginPath }: TSignInProps) => (
  <motion.div
    initial={FADE_HIDDEN}
    animate={FADE_SHOWN}
    exit={FADE_HIDDEN}
    className={SCREEN_CLASS}
  >
    <div className={TOP_SECTION_CLASS}>
      <header className={HEADER_CLASS}>
        <WrappedMark year={WRAP_YEAR} />
      </header>
      {topMakers && (
        <>
          <h2 className={TOP_MAKERS_HEADING_CLASS}>
            {TOP_MAKERS_LABEL} {topMakers.year}
          </h2>
          <UserMarquee items={topMakers.usernames} />
          <div className={LEADERBOARD_LINK_ROW_CLASS}>
            <Link href={CURRENT_LEADERBOARD_PATH} className={LEADERBOARD_LINK_CLASS}>
              {SEE_LEADERBOARD_LABEL} {WRAP_YEAR}
              <ArrowRight
                size={ICON_SIZE_PX.xs}
                aria-hidden='true'
                className={LEADERBOARD_ARROW_CLASS}
              />
            </Link>
          </div>
        </>
      )}
    </div>

    <div className={MAIN_SECTION_CLASS}>
      <div className={HERO_CLASS}>
        <a href={BADGE_URL} target='_blank' rel='noopener noreferrer' className={BADGE_LINK_CLASS}>
          <Image
            alt={BADGE_ALT}
            width={BADGE_WIDTH_PX}
            height={BADGE_HEIGHT_PX}
            src={BADGE_IMAGE_URL}
            unoptimized
          />
        </a>

        <h1 className={HEADLINE_CLASS}>
          {HEADLINE_LEAD} <br />
          <span className={ACCENT_HIGHLIGHT_CLASS}>{HEADLINE_ACCENT}</span>
        </h1>
      </div>

      <Card className={SIGN_IN_CARD_CLASS}>
        <SignInButton loginPath={loginPath} />
        <TrustList />
      </Card>

      <RoadmapCta />
    </div>

    <div className={FOOTER_CLASS}>
      {topMakers && <UserMarquee items={topMakers.usernames} isReversed />}
      <p className={AFFILIATION_NOTE_CLASS}>{AFFILIATION_NOTE}</p>
    </div>
  </motion.div>
);

export default SignIn;
