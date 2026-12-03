'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Check, Loader2, Zap } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { MouseEvent, useEffect, useState } from 'react';

import { getStatsDisclosure } from '@/lib/auth-messages';
import { getLeaderboardYearPath } from '@/lib/leaderboard-links';
import type { MarqueeMakers } from '@/lib/marquee';
import { getButtonClass } from '@/lib/ui-styles';
import { cn } from '@/lib/utils';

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
      className='min-h-dvh flex flex-col items-center justify-between gap-10 sm:gap-16 bg-black relative overflow-hidden'
    >
      <div className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full pointer-events-none'>
        <div className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#FF6154]/5 blur-[120px] rounded-full' />
      </div>

      <div className='w-full pt-8 sm:pt-12 z-10'>
        {topMakers && (
          <>
            <h2 className='text-[10px] font-black uppercase tracking-[0.3em] text-center text-white/50 mb-4'>
              {TOP_MAKERS_LABEL} {topMakers.year}
            </h2>
            <UserMarquee items={topMakers.usernames} />
            <div className='mt-2 flex justify-center'>
              <Link
                href={getLeaderboardYearPath(topMakers.year)}
                className='group inline-flex items-center gap-2 py-2 text-[10px] font-black italic uppercase tracking-widest text-white/50 hover:text-white transition-colors'
              >
                {SEE_LEADERBOARD_LABEL}
                <ArrowRight
                  size={10}
                  aria-hidden='true'
                  className='text-[#FF6154] group-hover:translate-x-1 transition-transform'
                />
              </Link>
            </div>
          </>
        )}
      </div>

      <div className='w-full max-w-md px-6 sm:px-8 z-20 space-y-8 sm:space-y-12'>
        <div className='text-center space-y-4'>
          <a
            href={BADGE_URL}
            target='_blank'
            rel='noopener noreferrer'
            className='flex items-center justify-center'
          >
            <Image
              alt='Product Hunt Wrapped 2025 - Your 2025 maker journey, visualized. | Product Hunt'
              width='250'
              height='54'
              src={BADGE_IMAGE_URL}
            />
          </a>

          <h1 className='text-6xl font-black italic uppercase tracking-tighter leading-none'>
            Find Your <br />
            <span className='text-[#FF6154]'>Rank.</span>
          </h1>
        </div>

        <div className='space-y-6'>
          <div className='relative group mx-auto w-full sm:w-fit'>
            <div className='absolute -inset-1 bg-gradient-to-r from-[#FF6154] to-orange-600 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000' />
            <a
              href={loginPath}
              onClick={handleSignInClick}
              aria-disabled={isRedirecting}
              className={cn(
                getButtonClass('accent'),
                'relative w-full sm:w-auto',
                isRedirecting && 'cursor-not-allowed brightness-75 active:scale-100'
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
                    className='size-5 bg-white text-[#FF6154] rounded-full flex items-center justify-center text-[11px] font-black'
                  >
                    P
                  </span>
                  <span>{SIGN_IN_LABEL}</span>
                </>
              )}
            </a>
          </div>

          <ul className='space-y-2 text-xs font-medium text-white/50'>
            {TRUST_LINES.map(line => (
              <li key={line} className='flex items-start gap-2'>
                <Check
                  size={14}
                  aria-hidden='true'
                  className='text-[#FF6154] mt-0.5 shrink-0'
                />
                <span>{line}</span>
              </li>
            ))}
            <li className='flex items-start gap-2'>
              <Check
                size={14}
                aria-hidden='true'
                className='text-[#FF6154] mt-0.5 shrink-0'
              />
              <span>
                Open source:{' '}
                <a
                  href={GITHUB_URL}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='text-white/60 underline underline-offset-4 decoration-white/20 hover:text-white transition-colors'
                >
                  see the code on GitHub
                </a>
              </span>
            </li>
          </ul>

          <div className='pt-6 border-t border-white/5 flex flex-col items-center gap-3'>
            <p className='text-[9px] font-bold text-white/50 uppercase tracking-[0.3em]'>
              System_Update: 2026_Protocols
            </p>
            <Link
              href='/roadmap'
              className='group flex items-center gap-2 bg-white/[0.03] border border-white/10 hover:border-[#FF6154]/50 px-6 py-2.5 rounded-full transition-all duration-300'
            >
              <Zap
                size={12}
                aria-hidden='true'
                className='text-[#FF6154] group-hover:animate-pulse'
              />
              <span className='text-[10px] font-black italic uppercase tracking-widest text-white/60 group-hover:text-white'>
                Influence the Roadmap
              </span>
              <ArrowRight
                size={10}
                aria-hidden='true'
                className='text-white/20 group-hover:translate-x-1 group-hover:text-[#FF6154] transition-all'
              />
            </Link>
          </div>
        </div>
      </div>

      <div className='w-full pb-8 sm:pb-12 z-10'>
        {topMakers && (
          <UserMarquee items={topMakers.usernames} reverse={true} />
        )}
      </div>
    </motion.div>
  );
};

export default SignIn;
