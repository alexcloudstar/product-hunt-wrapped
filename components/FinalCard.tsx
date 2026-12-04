import confetti from 'canvas-confetti';
import Link from 'next/link';
import { useEffect, useRef } from 'react';

import type { TWrapProfile } from '@/app/actions/getUserData';
import AccountActions from '@/components/AccountActions';
import RevealStatus from '@/components/RevealStatus';
import ShareActions from '@/components/ShareActions';
import ShareCard from '@/components/ShareCard';
import { useShareImage } from '@/hooks/useShareImage';
import type { TRevealFailure } from '@/lib/copy/feedback-messages';
import { getFinalCardNav } from '@/lib/final-card-nav';
import {
  FINAL_CARD_CONTROLS_CLASS,
  FINAL_CARD_FOOTER_GAP_CLASS,
  FINAL_CARD_NAV_CLASS,
  FINAL_CARD_SECTION_GAP_CLASS,
  getFinalCardButtonClass,
} from '@/lib/styles/final-card-styles';
import type { TLeaderboardPosition } from '@/lib/leaderboard-position';
import { getPersonaDataProps } from '@/lib/styles/persona-theme';
import type { TPersona } from '@/lib/personas';
import { getShareCardModel, getShareImageFileName } from '@/lib/share';
import { SITE_ROOT_PATH, toAbsoluteUrl } from '@/lib/site-url';
import type { TYearStats } from '@/lib/year-stats';

type TFinalCardProps = {
  onReset: () => void;
  profile: TWrapProfile;
  stats: TYearStats;
  year: number;
  persona: TPersona;
  globalRank: TLeaderboardPosition | null;
  publicLinkPath: string | null;
  loginPath: string;
  isStatsRemoved: boolean;
  onStatsRemoved: () => void;
  revealFailure: TRevealFailure | null;
  onRetryReveal: () => void;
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
  revealFailure,
  onRetryReveal,
}: TFinalCardProps) => {
  const cardRef = useRef<HTMLElement>(null);
  const { username, name, profileImage } = profile;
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
  const image = useShareImage(cardRef, JSON.stringify({ model, name, avatarUrl }));

  useEffect(() => {
    confetti(CONFETTI_OPTIONS);
  }, []);

  return (
    <div className='flex flex-col items-center' {...getPersonaDataProps(persona.key)}>
      <ShareCard
        ref={cardRef}
        model={model}
        name={name}
        persona={persona.key}
        avatarUrl={avatarUrl}
      />
      <div className={FINAL_CARD_CONTROLS_CLASS}>
        <ShareActions
          model={model}
          image={image}
          imageFileName={getShareImageFileName(username, year)}
        />
        <RevealStatus
          failure={isStatsRemoved ? null : revealFailure}
          loginPath={loginPath}
          onRetry={onRetryReveal}
          className={FINAL_CARD_SECTION_GAP_CLASS}
        />
        <div className={FINAL_CARD_NAV_CLASS}>
          <button type='button' onClick={onReset} className={getFinalCardButtonClass('secondary')}>
            {nav.profileLabel}
          </button>
          <Link href={nav.leaderboardHref} className={getFinalCardButtonClass('secondary')}>
            {nav.leaderboardLabel}
          </Link>
        </div>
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
