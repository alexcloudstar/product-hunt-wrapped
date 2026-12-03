import { toPng } from 'html-to-image';
import { Download } from 'lucide-react';
import { useRef, useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import Image from 'next/image';

import type { WrapProfile } from '@/app/actions/getUserData';
import { revealYear } from '@/app/actions/revealYear';
import AccountActions from '@/components/AccountActions';
import {
  FINAL_CARD_ACTIONS_CLASS,
  FINAL_CARD_WIDTH_CLASS,
  getFinalCardButtonClass,
} from '@/lib/final-card-styles';
import { shouldRevealYear } from '@/lib/reveal';
import { getStatSize } from '@/lib/stat-size';
import { cn } from '@/lib/utils';
import { WRAP_YEAR } from '@/lib/year';
import type { YearStats } from '@/lib/year-stats';

const AVATAR_SIZE = 40;
const SAVE_ICON_SIZE = 16;
const NO_RANK_LABEL = '-';

type TFinalCardProps = {
  onReset: () => void;
  profile: WrapProfile;
  stats: YearStats;
  year: number;
  persona: string;
  loginPath: string;
  isStatsRemoved: boolean;
  onStatsRemoved: () => void;
};

const FinalCard = ({
  onReset,
  profile,
  stats,
  year,
  persona,
  loginPath,
  isStatsRemoved,
  onStatsRemoved,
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

  useEffect(() => {
    confetti({ particleCount: 200, spread: 80, origin: { y: 0.6 } });
  }, []);

  useEffect(() => {
    if (!shouldRevealYear({ year, currentYear: WRAP_YEAR, isStatsRemoved })) return;

    const markYearRevealed = async () => {
      try {
        const result = await revealYear(year);
        if (!result.ok) throw new Error(result.error);
      } catch (err) {
        console.error('Reveal year failed', err);
      }
    };
    markYearRevealed();
  }, [year, isStatsRemoved]);

  const downloadImage = async () => {
    if (!ref.current) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(ref.current, {
        cacheBust: true,
        pixelRatio: 3,
      });
      const link = document.createElement('a');
      link.download = `${username || 'john doe'}-wrapped-${year}.png`;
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
        className={cn(
          FINAL_CARD_WIDTH_CLASS,
          'bg-white text-black p-[clamp(1.25rem,4dvh,2.5rem)] rounded-[3rem] shadow-2xl'
        )}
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
          Total Votes {year}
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
      <div className={FINAL_CARD_ACTIONS_CLASS}>
        <button
          onClick={downloadImage}
          disabled={downloading}
          className={getFinalCardButtonClass('secondary')}
        >
          {downloading ? (
            'Saving...'
          ) : (
            <>
              <Download size={SAVE_ICON_SIZE} /> Save
            </>
          )}
        </button>
        <button
          onClick={onReset}
          className={getFinalCardButtonClass('primary')}
        >
          Start Over
        </button>
      </div>
      <AccountActions
        loginPath={loginPath}
        isRemoved={isStatsRemoved}
        onRemoved={onStatsRemoved}
        className='mt-2'
      />
    </div>
  );
};

export default FinalCard;
