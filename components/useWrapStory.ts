import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { getUserData } from '@/app/actions/getUserData';
import type {
  GetUserDataResult,
  WrapAccount,
  WrapData,
} from '@/app/actions/getUserData';
import { revealYear } from '@/app/actions/revealYear';
import { useStoryNavigation } from '@/components/useStoryNavigation';
import { getAuthErrorMessage } from '@/lib/auth-messages';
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

const INITIAL_ANALYSIS_TEXT = 'Scanning API...';
const ANALYSIS_SEQUENCE = [
  'Analyzing Vote Velocity...',
  'Cross-referencing Yearly Ranks...',
  'Synthesizing Community Impact...',
  'Identity Confirmed.',
];
const ANALYSIS_STEP_MS = 1200;
const ANALYSIS_REVEAL_DELAY_MS = 1000;
const ANALYSIS_REVEAL_AT_MS =
  (ANALYSIS_SEQUENCE.length - 1) * ANALYSIS_STEP_MS + ANALYSIS_REVEAL_DELAY_MS;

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
          })
        : [],
    [wrapData, stats, comparison]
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
    try {
      const result = await revealYear(year);
      if (!result.ok) {
        console.error('Reveal year failed', year, result.error);
        return;
      }
      setRevealedYears(years => addRevealedYear(years, year));
    } catch (err) {
      console.error('Reveal year failed', year, err);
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
  const prev = () => step > 0 && setStep(s => s - 1);

  const scheduleAnalysis = (callback: () => void, delayMs: number) => {
    analysisTimersRef.current.push(setTimeout(callback, delayMs));
  };

  const startAnalysis = () => {
    setAnalyzing(true);
    ANALYSIS_SEQUENCE.forEach((text, i) => {
      scheduleAnalysis(() => setAnalysisText(text), i * ANALYSIS_STEP_MS);
    });
    scheduleAnalysis(() => {
      setAnalyzing(false);
      setStep(slides.indexOf(SLIDE.personaReveal));
    }, ANALYSIS_REVEAL_AT_MS);
  };

  const goNext = () => {
    if (currentSlideType === SLIDE.personaTrigger) startAnalysis();
    else next();
  };

  const navigation = useStoryNavigation({ goNext, prev });

  const resetAnalysis = () => {
    clearTimers(analysisTimersRef.current);
    setAnalyzing(false);
    setAnalysisText(INITIAL_ANALYSIS_TEXT);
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
      console.error('Failed to load user data', err);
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
    markStatsRemoved,
    ...navigation,
  };
};
