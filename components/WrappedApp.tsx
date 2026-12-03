'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import LoadingScreen from '@/components/LoadingScreen';
import ProfileScreen from '@/components/ProfileScreen';
import ProfileStatusRegion from '@/components/ProfileStatusRegion';
import ProgressBar from '@/components/ProgressBar';
import SignIn from '@/components/SignIn';
import StoryIntro from '@/components/StoryIntro';
import StoryNavButtons from '@/components/StoryNavButtons';
import WrapSlides from '@/components/WrapSlides';
import { useStoryFocus } from '@/components/useStoryFocus';
import { useWrapStory } from '@/components/useWrapStory';
import type { MarqueeMakers } from '@/lib/marquee';
import type { AuthErrorCode } from '@/lib/oauth';
import { HOME_PATH } from '@/lib/profile-ui';
import { getProfileLoadError } from '@/lib/profile-load';
import { getSlidePositionLabel, getStoryLabel } from '@/lib/story-a11y';
import { PROFILE_STEP, SIGN_IN_STEP } from '@/lib/story-state';

type TWrappedAppProps = {
  hasSession: boolean;
  authError: AuthErrorCode | null;
  loginPath: string;
  topMakers: MarqueeMakers | null;
};

const WrappedApp = ({
  hasSession,
  authError,
  loginPath,
  topMakers,
}: TWrappedAppProps) => {
  const router = useRouter();
  const {
    step,
    wrapData,
    account,
    finishedYears,
    revealedYears,
    stats,
    comparison,
    selectedYear,
    persona,
    profileLoad,
    isStoryIntroVisible,
    submitError,
    revealFailure,
    analyzing,
    analysisText,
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
    storyAreaRef,
    resetStoryScroll,
    handlePointerDown,
    handlePointerUp,
    handleStoryClick,
    clearPointerStart,
  } = useWrapStory({ hasSession, authError });
  const { setRegion, handleFocus, handleBlur } = useStoryFocus(step);
  const isStatsRemoved = account?.hasOptedOut ?? false;

  useEffect(() => {
    if (authError) router.replace(HOME_PATH);
  }, [authError, router]);

  return (
    <main className='relative min-h-dvh bg-black text-white font-sans overflow-hidden'>
      {hasSession && <ProfileStatusRegion load={profileLoad} />}
      <AnimatePresence mode='wait'>
        {step === SIGN_IN_STEP ? (
          <div key='input-container' className='relative w-full h-full'>
            <SignIn topMakers={topMakers} loginPath={loginPath} />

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
          </div>
        ) : step === PROFILE_STEP ? (
          <ProfileScreen
            key='profile'
            wrapData={wrapData}
            account={account}
            finishedYears={finishedYears}
            revealedYears={revealedYears}
            initialYear={selectedYear}
            loginPath={loginPath}
            loadError={getProfileLoadError(profileLoad)}
            onStartYear={startYear}
            onStatsRemoved={markStatsRemoved}
            onRetry={retryLoad}
          />
        ) : isStoryIntroVisible ? (
          <StoryIntro key='story-intro' year={selectedYear} />
        ) : analyzing ? (
          <LoadingScreen text={analysisText} />
        ) : (
          <motion.section
            key='story'
            ref={setRegion}
            tabIndex={-1}
            aria-roledescription='carousel'
            aria-label={getStoryLabel(selectedYear)}
            onFocus={handleFocus}
            onBlur={handleBlur}
            className='relative z-10 h-dvh flex flex-col outline-none'
          >
            <ProgressBar current={step} total={totalSteps} />
            <StoryNavButtons
              step={step}
              lastStep={totalSteps}
              onPrev={prev}
              onNext={goNext}
            />

            <div
              ref={storyAreaRef}
              aria-live='polite'
              className='flex-1 flex justify-center px-6 pt-12 pb-[max(1.5rem,env(safe-area-inset-bottom))] overflow-y-auto touch-pan-y touch-pinch-zoom select-none'
              onPointerDownCapture={handlePointerDown}
              onPointerUp={handlePointerUp}
              onPointerCancel={clearPointerStart}
              onClick={handleStoryClick}
            >
              <AnimatePresence mode='wait' onExitComplete={resetStoryScroll}>
                <motion.div
                  key={currentSlideType}
                  role='group'
                  aria-roledescription='slide'
                  aria-label={getSlidePositionLabel(step, totalSteps)}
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
                      comparison={comparison}
                      year={selectedYear}
                      persona={persona}
                      loginPath={loginPath}
                      account={account}
                      revealedYears={revealedYears}
                      isStatsRemoved={isStatsRemoved}
                      onStatsRemoved={markStatsRemoved}
                      onReset={returnToProfile}
                      revealFailure={revealFailure}
                      onRetryReveal={retryReveal}
                      onLaunchGoalSaved={recordLaunchGoal}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  );
};

export default WrappedApp;
