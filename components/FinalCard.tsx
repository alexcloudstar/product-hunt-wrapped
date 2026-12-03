import confetti from 'canvas-confetti';
import Link from 'next/link';
import { useEffect, useRef } from 'react';

import type { WrapProfile } from '@/app/actions/getUserData';
import AccountActions from '@/components/AccountActions';
import ShareActions from '@/components/ShareActions';
import ShareCard from '@/components/ShareCard';
import { useShareImage } from '@/components/useShareImage';
import { getFinalCardNav } from '@/lib/final-card-nav';
import {
  FINAL_CARD_FOOTER_GAP_CLASS,
  FINAL_CARD_NAV_CLASS,
  getFinalCardButtonClass,
} from '@/lib/final-card-styles';
import type { LeaderboardPosition } from '@/lib/leaderboard-position';
import type { Persona } from '@/lib/personas';
import { getShareCardModel, getShareImageFileName } from '@/lib/share';
import { SITE_ROOT_PATH, toAbsoluteUrl } from '@/lib/site-url';
import type { YearStats } from '@/lib/year-stats';

type TFinalCardProps = {
  onReset: () => void;
  profile: WrapProfile;
  stats: YearStats;
  year: number;
  persona: Persona;
  globalRank: LeaderboardPosition | null;
  publicLinkPath: string | null;
  loginPath: string;
  isStatsRemoved: boolean;
  onStatsRemoved: () => void;
};

const CONFETTI_OPTIONS = { particleCount: 200, spread: 80, origin: { y: 0.6 } };

const FinalCard = ({
  onReset,
  profile,
  stats,
  year,
  persona,
  globalRank,
  publicLinkPath,
  loginPath,
  isStatsRemoved,
  onStatsRemoved,
}: TFinalCardProps) => {
  const cardRef = useRef<HTMLElement>(null);
  const { username, profileImage } = profile;
  const avatarUrl = profileImage || null;
  const model = getShareCardModel({
    username,
    year,
    persona,
    stats,
    globalRank,
    linkUrl: toAbsoluteUrl(publicLinkPath ?? SITE_ROOT_PATH),
  });
  const nav = getFinalCardNav(year);
  const image = useShareImage(cardRef, JSON.stringify({ model, avatarUrl }));

  useEffect(() => {
    confetti(CONFETTI_OPTIONS);
  }, []);

  return (
    <div className='flex flex-col items-center'>
      <ShareCard ref={cardRef} model={model} avatarUrl={avatarUrl} />
      <ShareActions
        model={model}
        image={image}
        imageFileName={getShareImageFileName(username, year)}
      />
      <div className={FINAL_CARD_NAV_CLASS}>
        <button
          type='button'
          onClick={onReset}
          className={getFinalCardButtonClass('secondary')}
        >
          {nav.profileLabel}
        </button>
        <Link
          href={nav.leaderboardHref}
          className={getFinalCardButtonClass('secondary')}
        >
          {nav.leaderboardLabel}
        </Link>
      </div>
      <AccountActions
        loginPath={loginPath}
        isRemoved={isStatsRemoved}
        onRemoved={onStatsRemoved}
        className={FINAL_CARD_FOOTER_GAP_CLASS}
      />
    </div>
  );
};

export default FinalCard;
