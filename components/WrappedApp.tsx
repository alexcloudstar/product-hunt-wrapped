'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { getMakers } from '@/app/actions/getMakers';
import LoadingScreen from '@/components/LoadingScreen';
import ProfileScreen from '@/components/ProfileScreen';
import ProfileStatusRegion from '@/components/ProfileStatusRegion';
import ProgressBar from '@/components/ProgressBar';
import SignIn from '@/components/SignIn';
import StoryIntro from '@/components/StoryIntro';
import WrapSlides from '@/components/WrapSlides';
import { useWrapStory } from '@/components/useWrapStory';
import type { AuthErrorCode } from '@/lib/oauth';
import { HOME_PATH } from '@/lib/profile-ui';
import { getProfileLoadError } from '@/lib/profile-load';
import { PROFILE_STEP, SIGN_IN_STEP } from '@/lib/story-state';

type TWrappedAppProps = {
  hasSession: boolean;
  authError: AuthErrorCode | null;
  loginPath: string;
};

const WrappedApp = ({ hasSession, authError, loginPath }: TWrappedAppProps) => {
  const router = useRouter();
  const [recentMakers, setRecentMakers] = useState<string[]>([]);
  const {
    step,
    wrapData,
    account,
    finishedYears,
    revealedYears,
    stats,
    selectedYear,
    persona,
    profileLoad,
    isStoryIntroVisible,
    submitError,
    analyzing,
    analysisText,
    totalSteps,
    currentSlideType,
    startYear,
    returnToProfile,
    retryLoad,
    markStatsRemoved,
    storyAreaRef,
    resetStoryScroll,
    handlePointerDown,
    handlePointerUp,
    handleStoryClick,
    clearPointerStart,
  } = useWrapStory({ hasSession, authError });
  const isStatsRemoved = account?.hasOptedOut ?? false;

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
      {hasSession && <ProfileStatusRegion load={profileLoad} />}
      <AnimatePresence mode='wait'>
        {step === SIGN_IN_STEP ? (
          <div key='input-container' className='relative w-full h-full'>
            <SignIn recentMakers={recentMakers} loginPath={loginPath} />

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
          <motion.div
            key='story'
            className='relative z-10 h-dvh flex flex-col'
          >
            <ProgressBar current={step} total={totalSteps} />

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
                      year={selectedYear}
                      persona={persona}
                      loginPath={loginPath}
                      isStatsRemoved={isStatsRemoved}
                      onStatsRemoved={markStatsRemoved}
                      onReset={returnToProfile}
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
