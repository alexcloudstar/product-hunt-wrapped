import { useEffect, useRef } from 'react';
import type { MouseEvent, PointerEvent } from 'react';

import { getKeyDirection, isControlTarget } from '@/lib/story-keys';
import { getSwipeDirection, shouldIgnoreClickAfterSwipe } from '@/lib/swipe';

type PointerStart = {
  x: number;
  y: number;
  isInteractive: boolean;
};

type StoryNavigationInput = {
  goNext: () => void;
  prev: () => void;
};

const PRIMARY_POINTER_BUTTON = 0;
const TAP_SPLIT_RATIO = 0.5;

const isInteractiveTarget = (target: EventTarget) =>
  target instanceof Element &&
  (target.closest('button') !== null || target.closest('a') !== null);

export const useStoryNavigation = ({ goNext, prev }: StoryNavigationInput) => {
  const swipeAtMsRef = useRef<number | null>(null);
  const pointerStartRef = useRef<PointerStart | null>(null);
  const storyAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!storyAreaRef.current) return;
      const direction = getKeyDirection({
        key: e.key,
        hasModifier: e.altKey || e.ctrlKey || e.metaKey,
        isOnControl: isControlTarget(e.target),
      });
      if (!direction) return;
      e.preventDefault();
      if (direction === 'next') goNext();
      else prev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goNext, prev]);

  const clearPointerStart = () => {
    pointerStartRef.current = null;
  };

  const resetStoryScroll = () => {
    if (storyAreaRef.current) storyAreaRef.current.scrollTop = 0;
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    swipeAtMsRef.current = null;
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
    swipeAtMsRef.current = e.timeStamp;
    if (start.isInteractive) return;
    if (direction === 'next') goNext();
    else prev();
  };

  const handleStoryClick = (e: MouseEvent<HTMLDivElement>) => {
    const swipeAtMs = swipeAtMsRef.current;
    swipeAtMsRef.current = null;
    if (shouldIgnoreClickAfterSwipe(swipeAtMs, e.timeStamp)) return;
    if (isInteractiveTarget(e.target)) return;
    if (e.clientX > window.innerWidth * TAP_SPLIT_RATIO) goNext();
    else prev();
  };

  return {
    storyAreaRef,
    resetStoryScroll,
    handlePointerDown,
    handlePointerUp,
    handleStoryClick,
    clearPointerStart,
  };
};
