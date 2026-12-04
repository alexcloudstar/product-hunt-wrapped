import { CalendarDays, Search, Zap } from 'lucide-react';

import type { TWrapAccount, TWrapData } from '@/app/actions/getUserData';
import AccountAge from '@/components/AccountAge';
import BigStat from '@/components/BigStat';
import FinalCard from '@/components/FinalCard';
import GoalRecapSlide from '@/components/GoalRecapSlide';
import PersonaReveal from '@/components/PersonaReveal';
import PersonaTriggerSlide from '@/components/PersonaTriggerSlide';
import ProductDetail from '@/components/ProductDetail';
import RankSlide from '@/components/RankSlide';
import SummarySlide from '@/components/SummarySlide';
import SupportedProducts from '@/components/SupportedProducts';
import YearCompare from '@/components/YearCompare';
import YourNiche from '@/components/YourNiche';
import type { TRevealFailure } from '@/lib/copy/feedback-messages';
import { getLaunchRhythm, getLaunchRhythmCopy } from '@/lib/launch-rhythm';
import { getNicheCopy, getTopTopic } from '@/lib/launch-topics';
import { getPersonaRarityLine } from '@/lib/persona-rarity';
import { getNarrative, type TPersona } from '@/lib/personas';
import { getGlobalRank, getShareLinkPath } from '@/lib/share';
import { SLIDE } from '@/lib/story-state';
import { PERSONA_ICON_SIZE_CLASS } from '@/lib/styles/ui-block-styles';
import { WRAP_YEAR } from '@/lib/year';
import type { TYearComparison } from '@/lib/year-compare';
import type { TYearStats } from '@/lib/year-stats';

const STAT_ICON_CLASS = PERSONA_ICON_SIZE_CLASS.sm;

type TWrapSlidesProps = {
  slideType: string;
  data: TWrapData;
  stats: TYearStats;
  comparison: TYearComparison | null;
  year: number;
  persona: TPersona;
  loginPath: string;
  isStatsRemoved: boolean;
  onStatsRemoved: () => void;
  onReset: () => void;
  account: TWrapAccount | null;
  revealedYears: number[];
  revealFailure: TRevealFailure | null;
  onRetryReveal: () => void;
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
    return <SummarySlide stats={stats} year={year} />;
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
        icon={<Search className={STAT_ICON_CLASS} aria-hidden='true' />}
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
        icon={<CalendarDays className={STAT_ICON_CLASS} aria-hidden='true' />}
      />
    );
  }

  if (slideType === SLIDE.rank) {
    return <RankSlide bestLaunch={stats.bestLaunch} />;
  }

  if (slideType === SLIDE.votes) {
    return (
      <BigStat
        label='The Crowd Roared'
        val={stats.upvotesReceived}
        sub={`Total Upvotes across ${year}`}
        icon={<Zap className={STAT_ICON_CLASS} fill='currentColor' aria-hidden='true' />}
      />
    );
  }

  if (slideType === SLIDE.compare) {
    return comparison ? <YearCompare year={year} comparison={comparison} /> : null;
  }

  if (slideType === SLIDE.personaTrigger) {
    return (
      <PersonaTriggerSlide narrative={getNarrative(persona.key, profile.username, stats.year)} />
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
      />
    );
  }

  return null;
};

export default WrapSlides;
