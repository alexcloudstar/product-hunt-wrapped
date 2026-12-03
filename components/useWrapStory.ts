import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { getUserData } from '@/app/actions/getUserData';
import type {
  GetUserDataResult,
  WrapAccount,
  WrapData,
} from '@/app/actions/getUserData';
import { revealYear } from '@/app/actions/revealYear';
import { useStoryNavigation } from '@/components/useStoryNavigation';
import {
  INITIAL_ANALYSIS_TEXT,
  canGoBack,
  getAnalysisSchedule,
  getForwardAction,
} from '@/lib/analysis-sequence';
import { getAuthErrorMessage } from '@/lib/auth-messages';
import {
  getRevealFailure,
  type RevealFailure,
} from '@/lib/feedback-messages';
import { hasGoalRecap } from '@/lib/goal-recap';
import { withLaunchGoal } from '@/lib/launch-goal';
import type { AuthErrorCode } from '@/lib/oauth';
import { selectPersona } from '@/lib/personas';
import {
  getStoryIntroDelayMs,
  planLoadResult,
  shouldStartStory,
  type ProfileLoad,
} from '@/lib/profile-load';
import { addRevealedYear, mergeRevealedYears } from '@/lib/profile-view';
import { shouldRevealYear } from '@/lib/reveal';
import {
  PROFILE_STEP,
  SIGN_IN_STEP,
  SLIDE,
  buildSlides,
  getStoryStartState,
} from '@/lib/story-state';
import { WRAP_YEAR } from '@/lib/year';
import { compareToPreviousYear } from '@/lib/year-compare';
import { getYearStats } from '@/lib/year-stats';
import { summarizeYearStats } from '@/lib/year-summary';

type WrapStoryInput = {
  hasSession: boolean;
  authError: AuthErrorCode | null;
};

type Timer = ReturnType<typeof setTimeout>;

const REVEAL_LOG_MESSAGE = 'Reveal year failed';
const LOAD_LOG_MESSAGE = 'Failed to load user data';

const LOADING: ProfileLoad = { status: 'loading' };
const READY: ProfileLoad = { status: 'ready' };

const clearTimers = (timers: Timer[]) => {
  timers.splice(0).forEach(clearTimeout);
};

export const useWrapStory = ({ hasSession, authError }: WrapStoryInput) => {
  const [wrapData, setWrapData] = useState<WrapData | null>(null);
  const [account, setAccount] = useState<WrapAccount | null>(null);
  const [selectedYear, setSelectedYear] = useState(WRAP_YEAR);
  const [step, setStep] = useState(hasSession ? PROFILE_STEP : SIGN_IN_STEP);
  const [finishedYears, setFinishedYears] = useState<number[]>([]);
  const [revealedYears, setRevealedYears] = useState<number[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisText, setAnalysisText] = useState(INITIAL_ANALYSIS_TEXT);
  const [profileLoad, setProfileLoad] = useState<ProfileLoad>(LOADING);
  const [isIntroElapsed, setIsIntroElapsed] = useState(false);
  const [revealFailure, setRevealFailure] = useState<RevealFailure | null>(
    null
  );
  const [submitError, setSubmitError] = useState<string | null>(
    authError ? getAuthErrorMessage(authError) : null
  );
  const hasStartedFetch = useRef(false);
  const analysisTimersRef = useRef<Timer[]>([]);
  const introTimersRef = useRef<Timer[]>([]);
  const revealRequestsRef = useRef<Set<number>>(new Set());
  const isStoryIntroVisible =
    step > PROFILE_STEP &&
    !shouldStartStory({
      isIntroElapsed,
      isDataReady: profileLoad.status === 'ready',
    });

  const stats = useMemo(
    () => (wrapData ? getYearStats(wrapData.launches, selectedYear) : null),
    [wrapData, selectedYear]
  );

  const persona = useMemo(
    () =>
      selectPersona(
        summarizeYearStats(stats ?? getYearStats([], selectedYear), null)
      ),
    [stats, selectedYear]
  );

  const comparison = useMemo(
    () =>
      wrapData && stats ? compareToPreviousYear(wrapData.launches, stats) : null,
    [wrapData, stats]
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
    [wrapData, stats, comparison, account, selectedYear]
  );

  const totalSteps = slides.length - 1;
  const currentSlideType = slides[step] || '';

  const requestReveal = async (year: number) => {
    const isStatsRemoved = account?.hasOptedOut ?? false;
    const knownRevealedYears = mergeRevealedYears(
      revealedYears,
      account?.revealedYears ?? []
    );
    if (
      revealRequestsRef.current.has(year) ||
      !shouldRevealYear({
        year,
        currentYear: WRAP_YEAR,
        isStatsRemoved,
        revealedYears: knownRevealedYears,
      })
    ) {
      return;
    }

    revealRequestsRef.current.add(year);
    setRevealFailure(null);
    try {
      const result = await revealYear(year);
      if (!result.ok) {
        console.error(REVEAL_LOG_MESSAGE, year, result.error);
        setRevealFailure(getRevealFailure(result.error));
        return;
      }
      setRevealedYears(years => addRevealedYear(years, year));
    } catch (err) {
      console.error(REVEAL_LOG_MESSAGE, year, err);
      setRevealFailure(getRevealFailure('thrown'));
    } finally {
      revealRequestsRef.current.delete(year);
    }
  };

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
    if (canGoBack({ step, isAnalyzing: analyzing })) setStep(s => s - 1);
  };

  const scheduleAnalysis = (callback: () => void, delayMs: number) => {
    analysisTimersRef.current.push(setTimeout(callback, delayMs));
  };

  const startAnalysis = () => {
    clearTimers(analysisTimersRef.current);
    setAnalyzing(true);
    const { lines, revealAtMs } = getAnalysisSchedule();
    lines.forEach(({ atMs, text }) => {
      scheduleAnalysis(() => setAnalysisText(text), atMs);
    });
    scheduleAnalysis(() => {
      setAnalyzing(false);
      setStep(slides.indexOf(SLIDE.personaReveal));
    }, revealAtMs);
  };

  const goNext = () => {
    const action = getForwardAction({
      slideType: currentSlideType,
      isAnalyzing: analyzing,
    });
    if (action === 'analyze') startAnalysis();
    else if (action === 'next') next();
  };

  const retryReveal = () => requestReveal(selectedYear);

  const navigation = useStoryNavigation({ goNext, prev });

  const resetAnalysis = () => {
    clearTimers(analysisTimersRef.current);
    setAnalyzing(false);
    setAnalysisText(INITIAL_ANALYSIS_TEXT);
    setRevealFailure(null);
  };

  const startYear = (year: number) => {
    const startedAtMs = Date.now();
    const start = getStoryStartState(year);
    resetAnalysis();
    clearTimers(introTimersRef.current);
    setIsIntroElapsed(false);
    setSelectedYear(start.year);
    setStep(start.step);
    introTimersRef.current.push(
      setTimeout(
        () => setIsIntroElapsed(true),
        getStoryIntroDelayMs(startedAtMs, Date.now())
      )
    );
  };

  const markStatsRemoved = () => {
    setAccount(current =>
      current && {
        ...current,
        hasOptedOut: true,
        hasPublicPage: false,
        leaderboardPositions: {},
      }
    );
  };

  const recordLaunchGoal = (goal: number) => {
    setAccount(current =>
      current && {
        ...current,
        launchGoals: withLaunchGoal(current.launchGoals, WRAP_YEAR, goal),
      }
    );
  };

  const returnToProfile = () => {
    resetAnalysis();
    clearTimers(introTimersRef.current);
    setSubmitError(null);
    setStep(PROFILE_STEP);
  };

  const loadUserData = useCallback(async () => {
    let result: GetUserDataResult | null = null;
    try {
      result = await getUserData();
    } catch (err) {
      console.error(LOAD_LOG_MESSAGE, err);
    }

    const plan = planLoadResult(result);
    if (plan.status === 'ready') {
      setWrapData(plan.data);
      setAccount(plan.account);
      setProfileLoad(READY);
      return;
    }

    clearTimers(introTimersRef.current);
    if (plan.status === 'sign_in') {
      setSubmitError(plan.message);
    }
    setProfileLoad({ status: 'failed', message: plan.message });
    setStep(plan.step);
  }, []);

  const retryLoad = () => {
    setProfileLoad(LOADING);
    loadUserData();
  };

  useEffect(() => {
    const analysisTimers = analysisTimersRef.current;
    const introTimers = introTimersRef.current;
    return () => {
      clearTimers(analysisTimers);
      clearTimers(introTimers);
    };
  }, []);

  useEffect(() => {
    if (!hasSession || hasStartedFetch.current) return;
    hasStartedFetch.current = true;
    loadUserData();
  }, [hasSession, loadUserData]);

  return {
    wrapData,
    account,
    selectedYear,
    step,
    finishedYears,
    revealedYears,
    analyzing,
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
    recordLaunchGoal,
    ...navigation,
  };
};
