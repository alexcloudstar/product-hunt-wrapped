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
import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';
import RankRow from '@/components/ui/RankRow';
import UpvoteBox from '@/components/ui/UpvoteBox';
import type { RevealFailure } from '@/lib/feedback-messages';
import { formatCount } from '@/lib/format-count';
import { canSetLaunchGoal } from '@/lib/launch-goal';
import { getLaunchRhythm, getLaunchRhythmCopy } from '@/lib/launch-rhythm';
import { getNicheCopy, getTopTopic } from '@/lib/launch-topics';
import { getPersonaRarityLine } from '@/lib/persona-rarity';
import { getNarrative, type Persona } from '@/lib/personas';
import { getGlobalRank, getShareLinkPath } from '@/lib/share';
import { SLIDE } from '@/lib/story-state';
import {
  LAUNCH_LOGO_CLASS,
  PAGE_MUTED_TEXT_CLASS,
  SLIDE_KICKER_CLASS,
  SLIDE_SPACER_CLASS,
  SLIDE_TITLE_CLASS,
  TRIGGER_TILE_CLASS,
  getLaunchInitial,
} from '@/lib/story-styles';
import { CARD_CLASS, PERSONA_ICON_SIZE_CLASS, getPersonaIconTileClass } from '@/lib/ui-block-styles';
import { cn } from '@/lib/utils';
import { WRAP_YEAR } from '@/lib/year';
import type { YearComparison } from '@/lib/year-compare';
import type { Launch, YearStats } from '@/lib/year-stats';

const NO_VALUE_LABEL = '-';
const BEST_DAILY_RANK_LABEL = 'Best Daily Rank';
const GLOBAL_YEARLY_RANK_LABEL = 'Global Yearly Rank';
const TRIGGER_KICKER_LABEL = 'One more thing...';
const SUMMARY_STACK_LIMIT = 3;
const SUMMARY_STACK_TILT_CLASSES = ['-rotate-2', 'rotate-[1.5deg]', '-rotate-1'];
const STAT_ICON_CLASS = PERSONA_ICON_SIZE_CLASS.sm;
const TRIGGER_ICON_SIZE = 48;

const renderLaunchLogo = (launch: Launch) => (
  <span aria-hidden='true' className={LAUNCH_LOGO_CLASS}>
    {getLaunchInitial(launch.name)}
  </span>
);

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
        icon={<Rocket className={STAT_ICON_CLASS} aria-hidden='true' />}
      >
        {stats.launches.length > 0 && (
          <ul className='mt-[clamp(1.25rem,5dvh,2rem)] flex flex-col gap-2 text-left'>
            {stats.launches.slice(0, SUMMARY_STACK_LIMIT).map((launch, index) => (
              <li
                key={launch.id}
                className={cn(CARD_CLASS, SUMMARY_STACK_TILT_CLASSES[index])}
              >
                <RankRow
                  leading={renderLaunchLogo(launch)}
                  title={launch.name}
                  trailing={<UpvoteBox count={formatCount(launch.votesCount)} />}
                />
              </li>
            ))}
          </ul>
        )}
      </BigStat>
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
        <div className={cn(SLIDE_SPACER_CLASS, 'flex justify-center')}>
          <span className={cn(getPersonaIconTileClass('lg'), 'motion-safe:animate-pulse')}>
            <Globe className={PERSONA_ICON_SIZE_CLASS.lg} aria-hidden='true' />
          </span>
        </div>
        <div className='text-rank font-extrabold tracking-tighter tabular-nums'>
          {headlineRank !== null ? `#${headlineRank}` : NO_VALUE_LABEL}
        </div>
        <div className={cn(SLIDE_KICKER_CLASS, PAGE_MUTED_TEXT_CLASS, 'mt-5')}>
          {headlineLabel} ({bestLaunch?.name ?? NO_VALUE_LABEL})
        </div>
        {bestLaunch && (
          <Card className='mt-6 text-left'>
            <RankRow
              leading={renderLaunchLogo(bestLaunch)}
              title={bestLaunch.name}
              subtitle={bestLaunch.tagline}
              trailing={<UpvoteBox count={formatCount(bestLaunch.votesCount)} isActive />}
            />
          </Card>
        )}
        {hasSecondaryRank && (
          <div className='mt-4'>
            <Badge rank={`#${yearlyRank}`} label={GLOBAL_YEARLY_RANK_LABEL} />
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
        icon={<Zap className={STAT_ICON_CLASS} fill='currentColor' aria-hidden='true' />}
      />
    );
  }

  if (slideType === SLIDE.compare) {
    return comparison ? <YearCompare year={year} comparison={comparison} /> : null;
  }

  if (slideType === SLIDE.personaTrigger) {
    return (
      <div className='text-center'>
        <div className={cn(SLIDE_KICKER_CLASS, PAGE_MUTED_TEXT_CLASS, 'mb-4')}>
          {TRIGGER_KICKER_LABEL}
        </div>
        <div className={cn('mb-12 px-4 text-sm font-medium leading-relaxed', PAGE_MUTED_TEXT_CLASS)}>
          &quot;{getNarrative(persona.key, profile.username, stats.year)}&quot;
        </div>
        <div className='mb-8 flex justify-center'>
          <span className={TRIGGER_TILE_CLASS}>
            <Fingerprint size={TRIGGER_ICON_SIZE} aria-hidden='true' />
          </span>
        </div>
        <h2 className={cn(SLIDE_TITLE_CLASS, 'text-3xl')}>REVEAL MY PERSONA</h2>
        <p
          className={cn(
            'mt-5 text-[11px] font-bold uppercase tracking-[0.2em] motion-safe:animate-bounce',
            PAGE_MUTED_TEXT_CLASS
          )}
        >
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
