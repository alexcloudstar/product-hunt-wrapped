'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Check, Loader2, Zap } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { MouseEvent, useEffect, useState } from 'react';

import Card from '@/components/ui/Card';
import WrappedMark from '@/components/ui/WrappedMark';
import { getStatsDisclosure } from '@/lib/auth-messages';
import { getLeaderboardYearPath } from '@/lib/leaderboard-links';
import type { MarqueeMakers } from '@/lib/marquee';
import {
  ACCENT_HIGHLIGHT_CLASS,
  AFFILIATION_NOTE,
  AFFILIATION_NOTE_CLASS,
  DIVIDER_CLASS,
  EYEBROW_CLASS,
  INLINE_LINK_CLASS,
  PUBLIC_SCREEN_CLASS,
  SECONDARY_TEXT_CLASS,
} from '@/lib/public-screen-styles';
import { FOCUS_RING_CLASS, getButtonClass } from '@/lib/ui-styles';
import { cn } from '@/lib/utils';
import { WRAP_YEAR } from '@/lib/year';

import UserMarquee from './UserMarquee';

type TSignInProps = {
  topMakers: MarqueeMakers | null;
  loginPath: string;
};

const TOP_MAKERS_LABEL = 'Top makers';
const SEE_LEADERBOARD_LABEL = 'See the leaderboard';

const PAGE_SHOW_EVENT = 'pageshow';
const PRIMARY_MOUSE_BUTTON = 0;
const SIGN_IN_LABEL = 'Sign in with Product Hunt';
const REDIRECTING_LABEL = 'Opening Product Hunt...';
const SIGN_IN_ICON_SIZE = 16;
const GITHUB_URL = 'https://github.com/alexcloudstar/product-hunt-wrapped';
const BADGE_URL =
  'https://www.producthunt.com/products/product-hunt-wrapped-2025?embed=true&utm_source=badge-top-post-badge&utm_medium=badge&utm_campaign=badge-product-hunt-wrapped-2025';
const BADGE_IMAGE_URL =
  'https://api.producthunt.com/widgets/embed-image/v1/top-post-badge.svg?post_id=1054380&theme=light&period=daily&t=1766921891183';
const TRUST_LINES = [
  'Read-only: we read your launches, votes and ranks',
  'Your login is never stored and expires in 1 hour',
  getStatsDisclosure(),
];
const SMALL_LINK_CLASS = cn(
  'group inline-flex items-center gap-2 rounded-md py-2 text-xs font-bold transition-colors hover:text-persona-ink',
  SECONDARY_TEXT_CLASS,
  FOCUS_RING_CLASS
);
const ROADMAP_LINK_CLASS = cn(
  'group flex items-center gap-2 rounded-full bg-white px-5 py-2.5 ring-1 ring-persona-ink/10 transition-all duration-300 hover:ring-persona',
  FOCUS_RING_CLASS
);
const CHECK_ICON_CLASS = 'mt-0.5 shrink-0 text-persona';

const SignIn = ({ topMakers, loginPath }: TSignInProps) => {
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    const resetRedirecting = (event: PageTransitionEvent) => {
      if (event.persisted) setIsRedirecting(false);
    };
    window.addEventListener(PAGE_SHOW_EVENT, resetRedirecting);
    return () => window.removeEventListener(PAGE_SHOW_EVENT, resetRedirecting);
  }, []);

  const handleSignInClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const isModifiedClick =
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== PRIMARY_MOUSE_BUTTON;
    if (isModifiedClick) {
      return;
    }
    if (isRedirecting) {
      event.preventDefault();
      return;
    }
    setIsRedirecting(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={cn(
        PUBLIC_SCREEN_CLASS,
        'relative flex flex-col items-center justify-between gap-10 overflow-hidden sm:gap-16'
      )}
    >
      <div className='w-full pt-6 sm:pt-8'>
        <header className='mb-6 flex justify-center px-6 sm:mb-8'>
          <WrappedMark year={WRAP_YEAR} />
        </header>
        {topMakers && (
          <>
            <h2 className={cn('mb-4 text-center', EYEBROW_CLASS)}>
              {TOP_MAKERS_LABEL} {topMakers.year}
            </h2>
            <UserMarquee items={topMakers.usernames} />
            <div className='mt-2 flex justify-center'>
              <Link href={getLeaderboardYearPath(topMakers.year)} className={SMALL_LINK_CLASS}>
                {SEE_LEADERBOARD_LABEL}
                <ArrowRight
                  size={12}
                  aria-hidden='true'
                  className='text-persona transition-transform group-hover:translate-x-1'
                />
              </Link>
            </div>
          </>
        )}
      </div>

      <div className='w-full max-w-md space-y-8 px-6 sm:space-y-10 sm:px-8'>
        <div className='space-y-5 text-center'>
          <a
            href={BADGE_URL}
            target='_blank'
            rel='noopener noreferrer'
            className={cn('flex items-center justify-center rounded-md', FOCUS_RING_CLASS)}
          >
            <Image
              alt='Product Hunt Wrapped 2025 - Your 2025 maker journey, visualized. | Product Hunt'
              width='250'
              height='54'
              src={BADGE_IMAGE_URL}
            />
          </a>

          <h1 className='text-6xl font-extrabold leading-[1.05] tracking-tighter'>
            Find Your <br />
            <span className={ACCENT_HIGHLIGHT_CLASS}>Rank.</span>
          </h1>
        </div>

        <Card className='space-y-5 p-5'>
          <a
            href={loginPath}
            onClick={handleSignInClick}
            aria-disabled={isRedirecting}
            className={cn(
              getButtonClass('accent'),
              'w-full',
              isRedirecting && 'cursor-not-allowed brightness-90 active:scale-100'
            )}
          >
            {isRedirecting ? (
              <>
                <Loader2
                  size={SIGN_IN_ICON_SIZE}
                  aria-hidden='true'
                  className='animate-spin'
                />
                <span>{REDIRECTING_LABEL}</span>
              </>
            ) : (
              <>
                <span
                  aria-hidden='true'
                  className='flex size-5 items-center justify-center rounded-full bg-white text-[11px] font-black text-ph-ink'
                >
                  P
                </span>
                <span>{SIGN_IN_LABEL}</span>
              </>
            )}
          </a>

          <ul className={cn('space-y-2 text-xs font-medium', SECONDARY_TEXT_CLASS)}>
            {TRUST_LINES.map(line => (
              <li key={line} className='flex items-start gap-2'>
                <Check size={14} aria-hidden='true' className={CHECK_ICON_CLASS} />
                <span>{line}</span>
              </li>
            ))}
            <li className='flex items-start gap-2'>
              <Check size={14} aria-hidden='true' className={CHECK_ICON_CLASS} />
              <span>
                Open source:{' '}
                <a
                  href={GITHUB_URL}
                  target='_blank'
                  rel='noopener noreferrer'
                  className={INLINE_LINK_CLASS}
                >
                  see the code on GitHub
                </a>
              </span>
            </li>
          </ul>
        </Card>

        <div className={cn('flex flex-col items-center gap-3 pt-6', DIVIDER_CLASS)}>
          <p className={EYEBROW_CLASS}>
            System_Update: 2026_Protocols
          </p>
          <Link href='/roadmap' className={ROADMAP_LINK_CLASS}>
            <Zap
              size={12}
              aria-hidden='true'
              className='text-persona group-hover:animate-pulse'
            />
            <span
              className={cn(
                'text-xs font-extrabold transition-colors group-hover:text-persona-ink',
                SECONDARY_TEXT_CLASS
              )}
            >
              Influence the Roadmap
            </span>
            <ArrowRight
              size={12}
              aria-hidden='true'
              className='text-persona-ink/30 transition-all group-hover:translate-x-1 group-hover:text-persona'
            />
          </Link>
        </div>
      </div>

      <div className='w-full space-y-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]'>
        {topMakers && (
          <UserMarquee items={topMakers.usernames} reverse={true} />
        )}
        <p className={AFFILIATION_NOTE_CLASS}>{AFFILIATION_NOTE}</p>
      </div>
    </motion.div>
  );
};

export default SignIn;
