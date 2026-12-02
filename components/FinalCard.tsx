import { toPng } from 'html-to-image';
import { Download } from 'lucide-react';
import { useRef, useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import Image from 'next/image';

import type { WrapProfile } from '@/app/actions/getUserData';
import { removeMyStats } from '@/app/actions/removeMyStats';
import { STATS_MESSAGES, getResultErrorMessage } from '@/lib/auth-messages';
import { getStatSize } from '@/lib/stat-size';
import { cn } from '@/lib/utils';
import { WRAP_YEAR } from '@/lib/year';
import type { YearStats } from '@/lib/year-stats';

const LOGOUT_PATH = '/api/auth/logout';
const AVATAR_SIZE = 40;
const NO_RANK_LABEL = '-';
const FOOTER_BUTTON_CLASS =
  'min-h-11 inline-flex items-center px-2 text-xs font-bold text-white/40 underline underline-offset-4 decoration-white/20 hover:text-white/70 transition-colors';

type RemoveFailure = 'failed' | 'rate_limited' | 'unauthenticated';

const SIGN_IN_LINK_LABEL = 'Sign in';

const getRemoveFailureMessage = (failure: RemoveFailure): string => {
  if (failure === 'unauthenticated') {
    return STATS_MESSAGES.signInAgain;
  }
  if (failure === 'rate_limited') {
    return getResultErrorMessage('rate_limited');
  }
  return STATS_MESSAGES.failed;
};

type TFinalCardProps = {
  onReset: () => void;
  profile: WrapProfile;
  stats: YearStats;
  persona: string;
  loginPath: string;
};

const FinalCard = ({
  onReset,
  profile,
  stats,
  persona,
  loginPath,
}: TFinalCardProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const { username, profileImage: avatar } = profile;
  const totalVotes = stats.upvotesReceived;
  const statSize = getStatSize(totalVotes);
  const bestDailyRank = stats.bestLaunch?.dailyRank ?? null;
  const bestYearlyRank = stats.bestLaunch?.yearlyRank ?? null;
  const bestRank =
    bestDailyRank !== null ? `#${bestDailyRank} Daily` : NO_RANK_LABEL;
  const globalRank =
    bestYearlyRank !== null ? `#${bestYearlyRank}` : NO_RANK_LABEL;
  const [downloading, setDownloading] = useState(false);
  const [isRemovingStats, setIsRemovingStats] = useState(false);
  const [hasRemovedStats, setHasRemovedStats] = useState(false);
  const [removeFailure, setRemoveFailure] = useState<RemoveFailure | null>(
    null
  );
  const needsSignIn = removeFailure === 'unauthenticated';

  useEffect(() => {
    confetti({ particleCount: 200, spread: 80, origin: { y: 0.6 } });
  }, []);

  const handleRemoveStats = async () => {
    setIsRemovingStats(true);
    setRemoveFailure(null);
    try {
      const result = await removeMyStats();
      if (result.ok) {
        setHasRemovedStats(true);
      } else {
        setRemoveFailure(result.error === 'ph_error' ? 'failed' : result.error);
      }
    } catch (err) {
      console.error('Remove stats failed', err);
      setRemoveFailure('failed');
    } finally {
      setIsRemovingStats(false);
    }
  };

  const downloadImage = async () => {
    if (!ref.current) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(ref.current, {
        cacheBust: true,
        pixelRatio: 3,
      });
      const link = document.createElement('a');
      link.download = `${username || 'john doe'}-wrapped-${WRAP_YEAR}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Download failed', err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className='flex flex-col items-center'>
      <div
        ref={ref}
        className='w-[min(320px,100%)] bg-white text-black p-[clamp(1.25rem,4dvh,2.5rem)] rounded-[3rem] shadow-2xl'
      >
        <div className='flex items-center gap-3 mb-[clamp(1rem,3.5dvh,2.5rem)]'>
          {avatar && (
            <Image
              src={avatar}
              alt=''
              width={AVATAR_SIZE}
              height={AVATAR_SIZE}
              unoptimized
              className='w-10 h-10 rounded-full'
              crossOrigin='anonymous'
            />
          )}
          <div className='font-black text-sm uppercase'>
            @{username || 'john doe'}
          </div>
        </div>
        <div
          className={cn(
            'font-black leading-none tracking-tighter mb-2',
            statSize === 'long' ? 'text-card-stat-long' : 'text-card-stat'
          )}
        >
          {totalVotes}
        </div>
        <div className='text-[10px] font-black uppercase opacity-20 tracking-widest mb-[clamp(1rem,3.5dvh,2.5rem)]'>
          Total Votes {WRAP_YEAR}
        </div>
        <div className='space-y-2 mb-[clamp(1rem,3.5dvh,2.5rem)]'>
          <div className='flex justify-between border-b pb-1'>
            <span className='text-[9px] font-bold opacity-30 uppercase'>
              Best Rank
            </span>
            <span className='font-black text-sm'>{bestRank}</span>
          </div>
          <div className='flex justify-between border-b pb-1'>
            <span className='text-[9px] font-bold opacity-30 uppercase'>
              Global Rank
            </span>
            <span className='font-black text-sm'>{globalRank}</span>
          </div>
          <div className='flex justify-between border-b pb-1'>
            <span className='text-[9px] font-bold opacity-30 uppercase'>
              Persona
            </span>
            <span className='font-black text-sm italic'>{persona}</span>
          </div>
        </div>
        <div className='flex justify-between items-end'>
          <div className='font-black text-2xl italic leading-none'>
            PH
            <br />
            WRAPPED
          </div>
          <div className='w-10 h-10 bg-[#FF6154] rounded-xl flex items-center justify-center text-white font-black shadow-lg'>
            P
          </div>
        </div>
      </div>
      <div className='flex gap-4 mt-[clamp(1rem,3dvh,2rem)] w-full'>
        <button
          onClick={downloadImage}
          disabled={downloading}
          className='flex-1 bg-white text-black px-6 py-[clamp(0.75rem,2.2dvh,1.25rem)] rounded-2xl font-black shadow-xl flex items-center justify-center gap-2 active:scale-95 transition-all'
        >
          {downloading ? (
            'Saving...'
          ) : (
            <>
              <Download size={18} /> Save
            </>
          )}
        </button>
        <button
          onClick={onReset}
          className='flex-1 bg-[#FF6154] text-white px-6 py-[clamp(0.75rem,2.2dvh,1.25rem)] rounded-2xl font-black shadow-xl active:scale-95 transition-all'
        >
          Start Over
        </button>
      </div>
      <div className='flex items-center gap-2 mt-2'>
        <form action={LOGOUT_PATH} method='post'>
          <button type='submit' className={FOOTER_BUTTON_CLASS}>
            Sign out
          </button>
        </form>
        <button
          type='button'
          onClick={handleRemoveStats}
          disabled={isRemovingStats || hasRemovedStats || needsSignIn}
          className={cn(
            FOOTER_BUTTON_CLASS,
            'disabled:cursor-not-allowed disabled:opacity-60'
          )}
        >
          {hasRemovedStats ? STATS_MESSAGES.removed : STATS_MESSAGES.remove}
        </button>
      </div>
      {removeFailure && (
        <div role='alert' className='mt-3 text-xs font-bold text-red-500'>
          {getRemoveFailureMessage(removeFailure)}
          {needsSignIn && (
            <>
              {' '}
              <a
                href={loginPath}
                className='min-h-11 inline-flex items-center px-2 underline underline-offset-4'
              >
                {SIGN_IN_LINK_LABEL}
              </a>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default FinalCard;
