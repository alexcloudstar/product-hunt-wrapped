import { Fingerprint, Globe, Rocket, Search, Zap } from 'lucide-react';

import type { WrapData } from '@/app/actions/getUserData';
import AccountAge from '@/components/AccountAge';
import BigStat from '@/components/BigStat';
import FinalCard from '@/components/FinalCard';
import PersonaReveal from '@/components/PersonaReveal';
import ProductDetail from '@/components/ProductDetail';
import SupportedProducts from '@/components/SupportedProducts';
import { NARRATIVES, type Persona } from '@/lib/personas';
import { WRAP_YEAR } from '@/lib/year';
import type { YearStats } from '@/lib/year-stats';

export const SLIDE = {
  summary: 'summary',
  age: 'age',
  support: 'support',
  productPrefix: 'product-',
  hunter: 'hunter',
  rank: 'rank',
  votes: 'votes',
  personaTrigger: 'persona-trigger',
  personaReveal: 'persona-reveal',
  final: 'final',
} as const;

export const MAX_PRODUCT_SLIDES = 3;

const NO_VALUE_LABEL = '-';
const BEST_DAILY_RANK_LABEL = 'Best Daily Rank';
const GLOBAL_YEARLY_RANK_LABEL = 'Global Yearly Rank';

type TWrapSlidesProps = {
  slideType: string;
  data: WrapData;
  stats: YearStats;
  persona: Persona;
  loginPath: string;
  onReset: () => void;
};

const WrapSlides = ({
  slideType,
  data,
  stats,
  persona,
  loginPath,
  onReset,
}: TWrapSlidesProps) => {
  const { profile } = data;

  if (slideType === SLIDE.summary) {
    return (
      <BigStat
        label={`The ${WRAP_YEAR} Summary`}
        val={stats.launchCount}
        sub='Products Launched'
        icon={<Rocket className='text-[#FF6154]' />}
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
          className='mx-auto mb-8 text-[#FF6154] animate-pulse'
        />
        <div className='text-rank font-black italic'>
          {headlineRank !== null ? `#${headlineRank}` : NO_VALUE_LABEL}
        </div>
        <div className='text-white/40 font-bold uppercase tracking-widest mt-4 text-xs'>
          {headlineLabel} ({bestLaunch?.name ?? NO_VALUE_LABEL})
        </div>
        {hasSecondaryRank && (
          <div className='text-white/30 font-bold uppercase tracking-widest mt-2 text-xs'>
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
        sub={`Total Upvotes across ${WRAP_YEAR}`}
        icon={<Zap className='text-yellow-400' fill='currentColor' />}
      />
    );
  }

  if (slideType === SLIDE.personaTrigger) {
    return (
      <div className='text-center'>
        <div className='text-white/40 mb-10 text-sm font-medium uppercase tracking-widest leading-relaxed px-4'>
          &quot;{NARRATIVES[profile.username.length % NARRATIVES.length]}&quot;
        </div>
        <div className='w-24 h-24 bg-white/5 border border-white/10 rounded-full flex items-center justify-center mx-auto mb-6'>
          <Fingerprint size={40} className='text-[#FF6154]' />
        </div>
        <h2 className='text-2xl font-black italic'>REVEAL MY PERSONA</h2>
        <p className='text-[10px] text-white/20 mt-4 uppercase font-bold tracking-[0.2em] animate-bounce'>
          Tap to analyze
        </p>
      </div>
    );
  }

  if (slideType === SLIDE.personaReveal) {
    return <PersonaReveal persona={persona} />;
  }

  if (slideType === SLIDE.final) {
    return (
      <FinalCard
        profile={profile}
        stats={stats}
        persona={persona.name}
        loginPath={loginPath}
        onReset={onReset}
      />
    );
  }

  return null;
};

export default WrapSlides;
