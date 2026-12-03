import { CalendarDays, Fingerprint, Globe, Rocket, Search, Zap } from 'lucide-react';

import type { WrapAccount, WrapData } from '@/app/actions/getUserData';
import AccountAge from '@/components/AccountAge';
import BigStat from '@/components/BigStat';
import FinalCard from '@/components/FinalCard';
import GoalRecapSlide from '@/components/GoalRecapSlide';
import PersonaReveal from '@/components/PersonaReveal';
import ProductDetail from '@/components/ProductDetail';
import SupportedProducts from '@/components/SupportedProducts';
import YearCompare from '@/components/YearCompare';
import YourNiche from '@/components/YourNiche';
import type { RevealFailure } from '@/lib/feedback-messages';
import { canSetLaunchGoal } from '@/lib/launch-goal';
import { getLaunchRhythm, getLaunchRhythmCopy } from '@/lib/launch-rhythm';
import { getNicheCopy, getTopTopic } from '@/lib/launch-topics';
import { getPersonaRarityLine } from '@/lib/persona-rarity';
import { getNarrative, type Persona } from '@/lib/personas';
import { getGlobalRank, getShareLinkPath } from '@/lib/share';
import { SLIDE } from '@/lib/story-state';
import { WRAP_YEAR } from '@/lib/year';
import type { YearComparison } from '@/lib/year-compare';
import type { YearStats } from '@/lib/year-stats';

const NO_VALUE_LABEL = '-';
const BEST_DAILY_RANK_LABEL = 'Best Daily Rank';
const GLOBAL_YEARLY_RANK_LABEL = 'Global Yearly Rank';

type TWrapSlidesProps = {
  slideType: string;
  data: WrapData;
  stats: YearStats;
  comparison: YearComparison | null;
  year: number;
  persona: Persona;
  loginPath: string;
  isStatsRemoved: boolean;
  onStatsRemoved: () => void;
  onReset: () => void;
  account: WrapAccount | null;
  revealedYears: number[];
  revealFailure: RevealFailure | null;
  onRetryReveal: () => void;
  onLaunchGoalSaved: (goal: number) => void;
};

const WrapSlides = ({
  slideType,
  data,
  stats,
  comparison,
  year,
  persona,
  loginPath,
  isStatsRemoved,
  onStatsRemoved,
  onReset,
  account,
  revealedYears,
  revealFailure,
  onRetryReveal,
  onLaunchGoalSaved,
}: TWrapSlidesProps) => {
  const { profile } = data;

  if (slideType === SLIDE.goalRecap) {
    return (
      <GoalRecapSlide
        goals={account?.launchGoals ?? {}}
        year={year}
        launchCount={stats.launchCount}
      />
    );
  }

  if (slideType === SLIDE.summary) {
    return (
      <BigStat
        label={`The ${year} Summary`}
        val={stats.launchCount}
        sub='Products Launched'
        icon={<Rocket className='text-ph' />}
      />
    );
  }

  if (slideType === SLIDE.age) {
    return <AccountAge createdAt={profile.createdAt} />;
  }

  if (slideType === SLIDE.support) {
    return <SupportedProducts count={profile.votedCount} />;
  }

  if (slideType.startsWith(SLIDE.productPrefix)) {
    const index = parseInt(slideType.slice(SLIDE.productPrefix.length));
    const product = stats.launches[index];
    return product ? <ProductDetail product={product} /> : null;
  }

  if (slideType === SLIDE.hunter) {
    return (
      <BigStat
        label='The Hunter Mindset'
        val={profile.huntedCount}
        sub='Products hunted (all time)'
        icon={<Search className='text-blue-400' />}
      />
    );
  }

  if (slideType === SLIDE.niche) {
    const topic = getTopTopic(stats.launches);
    return topic ? <YourNiche copy={getNicheCopy(topic, year)} /> : null;
  }

  if (slideType === SLIDE.rhythm) {
    const rhythm = getLaunchRhythm(stats.launches);
    if (!rhythm) return null;
    const copy = getLaunchRhythmCopy(rhythm);
    return (
      <BigStat
        label={copy.label}
        val={copy.value}
        sub={copy.sub}
        icon={<CalendarDays className='text-ph' />}
      />
    );
  }

  if (slideType === SLIDE.rank) {
    const { bestLaunch } = stats;
    const yearlyRank = bestLaunch?.yearlyRank ?? null;
    const dailyRank = bestLaunch?.dailyRank ?? null;
    const hasDailyHeadline = dailyRank !== null;
    const headlineRank = hasDailyHeadline ? dailyRank : yearlyRank;
    const headlineLabel = hasDailyHeadline
      ? BEST_DAILY_RANK_LABEL
      : GLOBAL_YEARLY_RANK_LABEL;
    const hasSecondaryRank = hasDailyHeadline && yearlyRank !== null;
    return (
      <div className='text-center'>
        <Globe
          size={80}
          className='mx-auto mb-10 text-ph animate-pulse'
        />
        <div className='text-rank font-black italic'>
          {headlineRank !== null ? `#${headlineRank}` : NO_VALUE_LABEL}
        </div>
        <div className='text-white/50 font-bold uppercase tracking-widest mt-5 text-xs'>
          {headlineLabel} ({bestLaunch?.name ?? NO_VALUE_LABEL})
        </div>
        {hasSecondaryRank && (
          <div className='text-white/50 font-bold uppercase tracking-widest mt-3 text-xs'>
            {GLOBAL_YEARLY_RANK_LABEL} #{yearlyRank}
          </div>
        )}
      </div>
    );
  }

  if (slideType === SLIDE.votes) {
    return (
      <BigStat
        label='The Crowd Roared'
        val={stats.upvotesReceived}
        sub={`Total Upvotes across ${year}`}
        icon={<Zap className='text-yellow-400' fill='currentColor' />}
      />
    );
  }

  if (slideType === SLIDE.compare) {
    return comparison ? <YearCompare year={year} comparison={comparison} /> : null;
  }

  if (slideType === SLIDE.personaTrigger) {
    return (
      <div className='text-center'>
        <div className='text-white/50 mb-12 text-sm font-medium uppercase tracking-widest leading-relaxed px-4'>
          &quot;{getNarrative(persona.key, profile.username, stats.year)}&quot;
        </div>
        <div className='w-24 h-24 bg-white/5 border border-white/10 rounded-full flex items-center justify-center mx-auto mb-8'>
          <Fingerprint size={40} className='text-ph' />
        </div>
        <h2 className='text-2xl font-black italic'>REVEAL MY PERSONA</h2>
        <p className='text-[10px] text-white/50 mt-5 uppercase font-bold tracking-[0.2em] animate-bounce'>
          Tap to analyze
        </p>
      </div>
    );
  }

  if (slideType === SLIDE.personaReveal) {
    return (
      <PersonaReveal
        persona={persona}
        rarityLine={getPersonaRarityLine(persona, account?.personaRarity[year])}
      />
    );
  }

  if (slideType === SLIDE.final) {
    return (
      <FinalCard
        profile={profile}
        stats={stats}
        year={year}
        persona={persona}
        globalRank={getGlobalRank({ account, year, isStatsRemoved })}
        publicLinkPath={getShareLinkPath({
          username: profile.username,
          launches: data.launches,
          account,
          revealedYears,
          currentYear: WRAP_YEAR,
        })}
        loginPath={loginPath}
        isStatsRemoved={isStatsRemoved}
        onStatsRemoved={onStatsRemoved}
        onReset={onReset}
        revealFailure={revealFailure}
        onRetryReveal={onRetryReveal}
        launchGoal={account?.launchGoals[WRAP_YEAR] ?? null}
        canSetLaunchGoal={canSetLaunchGoal({
          year,
          currentYear: WRAP_YEAR,
          isStatsRemoved,
          launchCount: stats.launchCount,
        })}
        onLaunchGoalSaved={onLaunchGoalSaved}
      />
    );
  }

  return null;
};

export default WrapSlides;
