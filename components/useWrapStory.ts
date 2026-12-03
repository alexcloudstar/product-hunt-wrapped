import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { getUserData } from '@/app/actions/getUserData';
import type { WrapAccount, WrapData } from '@/app/actions/getUserData';
import { useStoryNavigation } from '@/components/useStoryNavigation';
import {
  AUTH_MESSAGES,
  getAuthErrorMessage,
  getResultErrorMessage,
} from '@/lib/auth-messages';
import type { AuthErrorCode } from '@/lib/oauth';
import { selectPersona } from '@/lib/personas';
import {
  getStoryIntroDelayMs,
  shouldStartStory,
  type ProfileLoad,
} from '@/lib/profile-load';
import { addRevealedYear } from '@/lib/profile-view';
import {
  PROFILE_STEP,
  SIGN_IN_STEP,
  SLIDE,
  buildSlides,
  getStoryStartState,
} from '@/lib/story-state';
import { WRAP_YEAR } from '@/lib/year';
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

  const slides = useMemo(
    () =>
      wrapData && stats
        ? buildSlides({
            stats,
            votedCount: wrapData.profile.votedCount,
            huntedCount: wrapData.profile.huntedCount,
          })
        : [],
    [wrapData, stats]
  );

  const totalSteps = slides.length - 1;
  const currentSlideType = slides[step] || '';

  const next = () => {
    if (step >= totalSteps) return;
    const nextStep = step + 1;
    if (slides[nextStep] === SLIDE.final) {
      setRevealedYears(years => addRevealedYear(years, selectedYear));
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
      current && { ...current, hasOptedOut: true, hasPublicPage: false }
    );
  };

  const returnToProfile = () => {
    resetAnalysis();
    clearTimers(introTimersRef.current);
    setSubmitError(null);
    setStep(PROFILE_STEP);
  };

  const loadUserData = useCallback(async () => {
    try {
      const result = await getUserData();

      if (result.ok) {
        setWrapData(result.data);
        setAccount(result.account);
        setProfileLoad(READY);
        return;
      }

      clearTimers(introTimersRef.current);
      if (result.error === 'unauthenticated') {
        setSubmitError(getResultErrorMessage(result.error));
        setStep(SIGN_IN_STEP);
        return;
      }

      setProfileLoad({
        status: 'failed',
        message: getResultErrorMessage(result.error),
      });
      setStep(PROFILE_STEP);
    } catch (err) {
      console.error(err);
      clearTimers(introTimersRef.current);
      setProfileLoad({ status: 'failed', message: AUTH_MESSAGES.failed });
      setStep(PROFILE_STEP);
    }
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
    revealedYears,
    analyzing,
    analysisText,
    profileLoad,
    isStoryIntroVisible,
    submitError,
    stats,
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
