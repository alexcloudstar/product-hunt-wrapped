import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { FocusEvent } from 'react';

import ProgressBar from '@/components/ProgressBar';
import StoryNavButtons from '@/components/StoryNavButtons';
import WrapSlides from '@/components/WrapSlides';
import type { TWrapStory } from '@/hooks/useWrapStory';
import { getPersonaDataProps } from '@/lib/styles/persona-theme';
import {
  REVEAL_FLOOD_SHOWN,
  getRevealFloodStart,
  getRevealTransition,
  toSeconds,
} from '@/lib/motion/reveal-motion';
import { getSlidePositionLabel, getStoryLabel } from '@/lib/copy/story-a11y';
import {
  REVEAL_FLOOD_CIRCLE_CLASS,
  REVEAL_FLOOD_LAYER_CLASS,
  STORY_SCROLL_AREA_CLASS,
  getSlideSurface,
  getSlideSurfaceClass,
  getStoryPersonaKey,
} from '@/lib/styles/story-styles';
import { cn } from '@/lib/utils';

type TStoryStageProps = {
  story: TWrapStory;
  loginPath: string;
  setRegion: (node: HTMLElement | null) => void;
  onFocus: () => void;
  onBlur: (event: FocusEvent<HTMLElement>) => void;
};

const REVEAL_FLOOD_EASE = 'easeOut';
const REVEAL_FLOOD_EXIT = { opacity: 0 };
const SLIDE_ENTER = { opacity: 0, scale: 0.9 };
const SLIDE_SHOWN = { opacity: 1, scale: 1 };
const SLIDE_EXIT = { opacity: 0, scale: 1.1 };

const StoryStage = ({ story, loginPath, setRegion, onFocus, onBlur }: TStoryStageProps) => {
  const {
    step,
    totalSteps,
    slides,
    currentSlideType,
    selectedYear,
    persona,
    wrapData,
    stats,
    account,
    comparison,
    revealedYears,
    revealFailure,
    goNext,
    prev,
    returnToProfile,
    retryReveal,
    markStatsRemoved,
    storyAreaRef,
    resetStoryScroll,
    handlePointerDown,
    handlePointerUp,
    handleStoryClick,
    clearPointerStart,
  } = story;
  const isStatsRemoved = account?.hasOptedOut ?? false;
  const revealTransition = getRevealTransition(useReducedMotion() ?? false);
  const slideSurface = getSlideSurface(currentSlideType);
  const storyPersonaKey = getStoryPersonaKey({ slides, step, personaKey: persona.key });

  return (
    <motion.section
      ref={setRegion}
      tabIndex={-1}
      aria-roledescription='carousel'
      aria-label={getStoryLabel(selectedYear)}
      onFocus={onFocus}
      onBlur={onBlur}
      {...getPersonaDataProps(storyPersonaKey)}
      className={cn(
        'relative z-10 h-dvh flex flex-col outline-none transition-colors',
        getSlideSurfaceClass(slideSurface),
      )}
    >
      <AnimatePresence>
        {slideSurface === 'persona' && (
          <motion.div
            key='reveal-flood'
            aria-hidden='true'
            exit={REVEAL_FLOOD_EXIT}
            className={REVEAL_FLOOD_LAYER_CLASS}
          >
            <motion.div
              initial={getRevealFloodStart(revealTransition.kind)}
              animate={REVEAL_FLOOD_SHOWN}
              transition={{
                duration: toSeconds(revealTransition.durationMs),
                ease: REVEAL_FLOOD_EASE,
              }}
              className={REVEAL_FLOOD_CIRCLE_CLASS}
            />
          </motion.div>
        )}
      </AnimatePresence>
      <ProgressBar current={step} total={totalSteps} />
      <StoryNavButtons step={step} lastStep={totalSteps} onPrev={prev} onNext={goNext} />

      <div
        ref={storyAreaRef}
        aria-live='polite'
        className={STORY_SCROLL_AREA_CLASS}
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
            initial={SLIDE_ENTER}
            animate={SLIDE_SHOWN}
            exit={SLIDE_EXIT}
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
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.section>
  );
};

export default StoryStage;
