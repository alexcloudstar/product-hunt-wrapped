import { useEffect, useMemo, useRef, useState } from 'react';

import { useAnalysisSequence } from '@/hooks/useAnalysisSequence';
import { useProfileLoad, type TFailedLoadPlan } from '@/hooks/useProfileLoad';
import { useRevealRequests } from '@/hooks/useRevealRequests';
import { useStoryNavigation } from '@/hooks/useStoryNavigation';
import { canGoBack, getForwardAction } from '@/lib/analysis-sequence';
import { getAuthErrorMessage } from '@/lib/copy/auth-messages';
import { hasGoalRecap } from '@/lib/goal-recap';
import type { TAuthErrorCode } from '@/lib/oauth';
import { selectPersona } from '@/lib/personas';
import { getStoryIntroDelayMs, shouldStartStory } from '@/lib/profile-load';
import { addRevealedYear } from '@/lib/profile-view';
import {
  PROFILE_STEP,
  SIGN_IN_STEP,
  SLIDE,
  buildSlides,
  getStoryStartState,
} from '@/lib/story-state';
import { clearTimers, type TTimer } from '@/lib/timers';
import { WRAP_YEAR } from '@/lib/year';
import { compareToPreviousYear } from '@/lib/year-compare';
import { getYearStats } from '@/lib/year-stats';
import { summarizeYearStats } from '@/lib/year-summary';

type TWrapStoryInput = {
  hasSession: boolean;
  authError: TAuthErrorCode | null;
};

export const useWrapStory = ({ hasSession, authError }: TWrapStoryInput) => {
  const [selectedYear, setSelectedYear] = useState(WRAP_YEAR);
  const [step, setStep] = useState(hasSession ? PROFILE_STEP : SIGN_IN_STEP);
  const [finishedYears, setFinishedYears] = useState<number[]>([]);
  const [isIntroElapsed, setIsIntroElapsed] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(
    authError ? getAuthErrorMessage(authError) : null,
  );
  const introTimersRef = useRef<TTimer[]>([]);

  const handleLoadFailed = (plan: TFailedLoadPlan) => {
    clearTimers(introTimersRef.current);
    if (plan.status === 'sign_in') setSubmitError(plan.message);
    setStep(plan.step);
  };

  const { wrapData, account, profileLoad, retryLoad, markStatsRemoved } = useProfileLoad({
    hasSession,
    onLoadFailed: handleLoadFailed,
  });
  const { revealedYears, revealFailure, requestReveal, clearRevealFailure } =
    useRevealRequests(account);
  const { isAnalyzing, analysisText, startAnalysis, resetAnalysis } = useAnalysisSequence();

  const isStoryIntroVisible =
    step > PROFILE_STEP &&
    !shouldStartStory({
      isIntroElapsed,
      isDataReady: profileLoad.status === 'ready',
    });

  const stats = useMemo(
    () => (wrapData ? getYearStats(wrapData.launches, selectedYear) : null),
    [wrapData, selectedYear],
  );

  const persona = useMemo(
    () => selectPersona(summarizeYearStats(stats ?? getYearStats([], selectedYear), null)),
    [stats, selectedYear],
  );

  const comparison = useMemo(
    () => (wrapData && stats ? compareToPreviousYear(wrapData.launches, stats) : null),
    [wrapData, stats],
  );

  const slides = useMemo(
    () =>
      wrapData && stats
        ? buildSlides({
            stats,
            votedCount: wrapData.profile.votedCount,
            huntedCount: wrapData.profile.huntedCount,
            hasComparison: comparison !== null,
            hasGoalRecap: hasGoalRecap(account?.launchGoals ?? {}, selectedYear),
          })
        : [],
    [wrapData, stats, comparison, account, selectedYear],
  );

  const totalSteps = slides.length - 1;
  const currentSlideType = slides[step] || '';

  const next = () => {
    if (step >= totalSteps) return;
    const nextStep = step + 1;
    if (slides[nextStep] === SLIDE.final) {
      setFinishedYears(years => addRevealedYear(years, selectedYear));
      requestReveal(selectedYear);
    }
    setStep(nextStep);
  };

  const prev = () => {
    if (canGoBack({ step, isAnalyzing })) setStep(current => current - 1);
  };

  const goNext = () => {
    const action = getForwardAction({ slideType: currentSlideType, isAnalyzing });
    if (action === 'analyze') {
      startAnalysis(() => setStep(slides.indexOf(SLIDE.personaReveal)));
    } else if (action === 'next') {
      next();
    }
  };

  const retryReveal = () => requestReveal(selectedYear);

  const navigation = useStoryNavigation({ goNext, prev });

  const resetStory = () => {
    resetAnalysis();
    clearRevealFailure();
    clearTimers(introTimersRef.current);
  };

  const startYear = (year: number) => {
    const startedAtMs = Date.now();
    const start = getStoryStartState(year);
    resetStory();
    setIsIntroElapsed(false);
    setSelectedYear(start.year);
    setStep(start.step);
    introTimersRef.current.push(
      setTimeout(() => setIsIntroElapsed(true), getStoryIntroDelayMs(startedAtMs, Date.now())),
    );
  };

  const returnToProfile = () => {
    resetStory();
    setSubmitError(null);
    setStep(PROFILE_STEP);
  };

  useEffect(() => {
    const introTimers = introTimersRef.current;
    return () => clearTimers(introTimers);
  }, []);

  return {
    wrapData,
    account,
    selectedYear,
    step,
    finishedYears,
    revealedYears,
    isAnalyzing,
    analysisText,
    profileLoad,
    isStoryIntroVisible,
    submitError,
    revealFailure,
    stats,
    comparison,
    persona,
    slides,
    totalSteps,
    currentSlideType,
    goNext,
    prev,
    startYear,
    returnToProfile,
    retryLoad,
    retryReveal,
    markStatsRemoved,
    ...navigation,
  };
};

export type TWrapStory = ReturnType<typeof useWrapStory>;
