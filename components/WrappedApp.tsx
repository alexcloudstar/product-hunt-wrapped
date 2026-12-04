'use client';

import { AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import LoadingScreen from '@/components/LoadingScreen';
import ProfileScreen from '@/components/ProfileScreen';
import ProfileStatusRegion from '@/components/ProfileStatusRegion';
import SignIn from '@/components/SignIn';
import StoryIntro from '@/components/StoryIntro';
import StoryStage from '@/components/StoryStage';
import SubmitErrorToast from '@/components/SubmitErrorToast';
import { useStoryFocus } from '@/hooks/useStoryFocus';
import { useWrapStory } from '@/hooks/useWrapStory';
import type { TMarqueeMakers } from '@/lib/marquee';
import type { TAuthErrorCode } from '@/lib/oauth';
import { HOME_PATH } from '@/lib/styles/profile-ui';
import { getProfileLoadError } from '@/lib/profile-load';
import { PROFILE_STEP, SIGN_IN_STEP } from '@/lib/story-state';

type TWrappedAppProps = {
  hasSession: boolean;
  authError: TAuthErrorCode | null;
  loginPath: string;
  topMakers: TMarqueeMakers | null;
};

const WrappedApp = ({ hasSession, authError, loginPath, topMakers }: TWrappedAppProps) => {
  const router = useRouter();
  const story = useWrapStory({ hasSession, authError });
  const { step, selectedYear, profileLoad } = story;
  const { setRegion, handleFocus, handleBlur } = useStoryFocus(step);

  useEffect(() => {
    if (authError) router.replace(HOME_PATH);
  }, [authError, router]);

  return (
    <main className='relative min-h-dvh bg-persona-tint text-persona-ink font-sans overflow-hidden'>
      {hasSession && <ProfileStatusRegion load={profileLoad} />}
      <AnimatePresence mode='wait'>
        {step === SIGN_IN_STEP ? (
          <div key='input-container' className='relative w-full h-full'>
            <SignIn topMakers={topMakers} loginPath={loginPath} />
            <SubmitErrorToast message={story.submitError} />
          </div>
        ) : step === PROFILE_STEP ? (
          <ProfileScreen
            key='profile'
            wrapData={story.wrapData}
            account={story.account}
            finishedYears={story.finishedYears}
            revealedYears={story.revealedYears}
            initialYear={selectedYear}
            loginPath={loginPath}
            loadError={getProfileLoadError(profileLoad)}
            onStartYear={story.startYear}
            onStatsRemoved={story.markStatsRemoved}
            onRetry={story.retryLoad}
          />
        ) : story.isStoryIntroVisible ? (
          <StoryIntro key='story-intro' year={selectedYear} />
        ) : story.isAnalyzing ? (
          <LoadingScreen text={story.analysisText} />
        ) : (
          <StoryStage
            key='story'
            story={story}
            loginPath={loginPath}
            setRegion={setRegion}
            onFocus={handleFocus}
            onBlur={handleBlur}
          />
        )}
      </AnimatePresence>
    </main>
  );
};

export default WrappedApp;
