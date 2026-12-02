'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useMemo } from 'react';
import type { MouseEvent, PointerEvent } from 'react';

import { getMakers } from '@/app/actions/getMakers';
import { getUserData } from '@/app/actions/getUserData';
import type { WrapData } from '@/app/actions/getUserData';
import Landing from '@/components/Landing';
import LoadingScreen from '@/components/LoadingScreen';
import ProgressBar from '@/components/ProgressBar';
import SignIn from '@/components/SignIn';
import WrapSlides, {
  MAX_PRODUCT_SLIDES,
  SLIDE,
} from '@/components/WrapSlides';
import {
  AUTH_MESSAGES,
  getAuthErrorMessage,
  getResultErrorMessage,
} from '@/lib/auth-messages';
import type { AuthErrorCode } from '@/lib/oauth';
import { selectPersona } from '@/lib/personas';
import { getSwipeDirection } from '@/lib/swipe';
import { WRAP_YEAR } from '@/lib/year';
import { getYearStats } from '@/lib/year-stats';

type TWrappedAppProps = {
  hasSession: boolean;
  authError: AuthErrorCode | null;
  loginPath: string;
};

type PointerStart = {
  x: number;
  y: number;
  isInteractive: boolean;
};

const HOME_PATH = '/';
const PRIMARY_POINTER_BUTTON = 0;
const TAP_SPLIT_RATIO = 0.5;

const isInteractiveTarget = (target: EventTarget) =>
  target instanceof Element &&
  (target.closest('button') !== null || target.closest('a') !== null);

const WrappedApp = ({ hasSession, authError, loginPath }: TWrappedAppProps) => {
  const router = useRouter();
  const [wrapData, setWrapData] = useState<WrapData | null>(null);
  const [step, setStep] = useState(-2);
  const [analyzing, setAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(hasSession);
  const [submitError, setSubmitError] = useState<string | null>(
    authError ? getAuthErrorMessage(authError) : null
  );
  const [analysisText, setAnalysisText] = useState('Scanning API...');
  const [recentMakers, setRecentMakers] = useState<string[]>([]);
  const hasStartedFetch = useRef(false);
  const didSwipeRef = useRef(false);
  const pointerStartRef = useRef<PointerStart | null>(null);
  const storyAreaRef = useRef<HTMLDivElement>(null);

  const stats = useMemo(
    () => (wrapData ? getYearStats(wrapData.launches, WRAP_YEAR) : null),
    [wrapData]
  );

  const persona = useMemo(
    () =>
      wrapData && stats
        ? selectPersona({
            launches: stats.launchCount,
            upvotes: stats.upvotesReceived,
            bestYearlyRank: stats.bestYearlyRank,
            hunted: wrapData.profile.huntedCount,
            supported: wrapData.profile.votedCount,
          })
        : selectPersona(null),
    [wrapData, stats]
  );

  const slides = useMemo(() => {
    if (!wrapData || !stats) return [];
    const { profile } = wrapData;
    const activeSlides: string[] = [SLIDE.summary, SLIDE.age];
    if (profile.votedCount > 0) activeSlides.push(SLIDE.support);
    stats.launches
      .slice(0, MAX_PRODUCT_SLIDES)
      .forEach((_, i) => activeSlides.push(`${SLIDE.productPrefix}${i}`));
    if (profile.huntedCount > 0) activeSlides.push(SLIDE.hunter);
    const hasRank =
      stats.bestLaunch !== null &&
      (stats.bestLaunch.dailyRank !== null ||
        stats.bestLaunch.yearlyRank !== null);
    if (hasRank) activeSlides.push(SLIDE.rank);
    if (stats.upvotesReceived > 0) activeSlides.push(SLIDE.votes);
    activeSlides.push(SLIDE.personaTrigger, SLIDE.personaReveal, SLIDE.final);
    return activeSlides;
  }, [wrapData, stats]);

  const TOTAL_STEPS = slides.length - 1;

  const next = () => step < TOTAL_STEPS && setStep(s => s + 1);
  const prev = () => step > 0 && setStep(s => s - 1);

  const startAnalysis = () => {
    setAnalyzing(true);
    const sequence = [
      'Analyzing Vote Velocity...',
      'Cross-referencing Yearly Ranks...',
      'Synthesizing Community Impact...',
      'Identity Confirmed.',
    ];
    sequence.forEach((text, i) => {
      setTimeout(() => {
        setAnalysisText(text);
        if (i === sequence.length - 1) {
          setTimeout(() => {
            setAnalyzing(false);
            const revealIndex = slides.indexOf(SLIDE.personaReveal);
            setStep(revealIndex);
          }, 1000);
        }
      }, i * 1200);
    });
  };

  const currentSlideType = slides[step] || '';

  const goNext = () => {
    if (currentSlideType === SLIDE.personaTrigger) startAnalysis();
    else next();
  };

  const clearPointerStart = () => {
    pointerStartRef.current = null;
  };

  const resetStoryScroll = () => {
    if (storyAreaRef.current) storyAreaRef.current.scrollTop = 0;
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    didSwipeRef.current = false;
    if (!e.isPrimary || e.button !== PRIMARY_POINTER_BUTTON) {
      clearPointerStart();
      return;
    }
    pointerStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      isInteractive: isInteractiveTarget(e.target),
    };
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary) return;
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (!start) return;
    const direction = getSwipeDirection(
      e.clientX - start.x,
      e.clientY - start.y
    );
    if (!direction) return;
    didSwipeRef.current = true;
    if (start.isInteractive) return;
    if (direction === 'next') goNext();
    else prev();
  };

  const handleStoryClick = (e: MouseEvent<HTMLDivElement>) => {
    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      return;
    }
    if (isInteractiveTarget(e.target)) return;
    if (e.clientX > window.innerWidth * TAP_SPLIT_RATIO) goNext();
    else prev();
  };

  useEffect(() => {
    if (!hasSession || hasStartedFetch.current) return;
    hasStartedFetch.current = true;

    const loadUserData = async () => {
      try {
        const result = await getUserData();

        if (result.ok) {
          setWrapData(result.data);
          setStep(-1);
          return;
        }

        setSubmitError(getResultErrorMessage(result.error));
      } catch (err) {
        console.error(err);
        setSubmitError(AUTH_MESSAGES.failed);
      } finally {
        setIsSubmitting(false);
      }
    };

    loadUserData();
  }, [hasSession]);

  useEffect(() => {
    if (authError) router.replace(HOME_PATH);
  }, [authError, router]);

  useEffect(() => {
    const fetchMakers = async () => {
      const makers = await getMakers();
      setRecentMakers(
        makers.map((maker: { username: string }) => maker.username)
      );
    };
    fetchMakers();
  }, []);

  return (
    <main className='relative min-h-dvh bg-black text-white font-sans overflow-hidden select-none'>
      <AnimatePresence mode='wait'>
        {step === -2 ? (
          <div key='input-container' className='relative w-full h-full'>
            {!isSubmitting && (
              <SignIn recentMakers={recentMakers} loginPath={loginPath} />
            )}

            <AnimatePresence>
              {submitError && (
                <motion.div
                  role='alert'
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 50, opacity: 0 }}
                  className='fixed bottom-32 left-1/2 -translate-x-1/2 z-[100] bg-red-500/10 border border-red-500/50 backdrop-blur-xl px-6 py-3 rounded-2xl flex items-center gap-3 text-red-500 text-sm font-bold'
                >
                  <AlertCircle size={18} />
                  {submitError}
                </motion.div>
              )}
            </AnimatePresence>

            {isSubmitting && (
              <div className='fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm flex items-center justify-center'>
                <div className='flex flex-col items-center gap-4'>
                  <div className='w-12 h-12 border-4 border-[#FF6154]/20 border-t-[#FF6154] rounded-full animate-spin' />
                  <p className='text-[10px] font-black uppercase tracking-[0.3em] text-white/40'>
                    Fetching your {WRAP_YEAR}...
                  </p>
                </div>
              </div>
            )}
          </div>
        ) : step === -1 ? (
          <Landing setStep={setStep} />
        ) : analyzing ? (
          <LoadingScreen text={analysisText} />
        ) : (
          <motion.div
            key='story'
            className='relative z-10 h-dvh flex flex-col'
          >
            <ProgressBar current={step} total={TOTAL_STEPS} />

            <div
              ref={storyAreaRef}
              className='flex-1 flex justify-center px-6 pt-12 pb-[max(1.5rem,env(safe-area-inset-bottom))] overflow-y-auto touch-pan-y touch-pinch-zoom'
              onPointerDownCapture={handlePointerDown}
              onPointerUp={handlePointerUp}
              onPointerCancel={clearPointerStart}
              onClick={handleStoryClick}
            >
              <AnimatePresence mode='wait' onExitComplete={resetStoryScroll}>
                <motion.div
                  key={currentSlideType}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.1 }}
                  className='my-auto w-full max-w-lg'
                >
                  {wrapData && stats && (
                    <WrapSlides
                      slideType={currentSlideType}
                      data={wrapData}
                      stats={stats}
                      persona={persona}
                      loginPath={loginPath}
                      onReset={() => {
                        setStep(-1);
                        setSubmitError(null);
                      }}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};

export default WrappedApp;
