import { useEffect, useEffectEvent, useRef } from 'react';
import type { MouseEvent, PointerEvent } from 'react';

import { getKeyDirection, isControlTarget } from '@/lib/story-keys';
import { getSwipeDirection, shouldIgnoreClickAfterSwipe } from '@/lib/swipe';

type TPointerStart = {
  x: number;
  y: number;
  isInteractive: boolean;
};

type TStoryNavigationInput = {
  goNext: () => void;
  prev: () => void;
};

const PRIMARY_POINTER_BUTTON = 0;
const TAP_SPLIT_RATIO = 0.5;
const KEYDOWN_EVENT = 'keydown';

const isInteractiveTarget = (target: EventTarget) => isControlTarget(target);

export const useStoryNavigation = ({ goNext, prev }: TStoryNavigationInput) => {
  const swipeAtMsRef = useRef<number | null>(null);
  const pointerStartRef = useRef<TPointerStart | null>(null);
  const storyAreaRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (!storyAreaRef.current) return;
    const direction = getKeyDirection({
      key: event.key,
      hasModifier: event.altKey || event.ctrlKey || event.metaKey,
      isOnControl: isControlTarget(event.target),
    });
    if (!direction) return;
    event.preventDefault();
    if (direction === 'next') goNext();
    else prev();
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleKeyDown(event);
    window.addEventListener(KEYDOWN_EVENT, listener);
    return () => window.removeEventListener(KEYDOWN_EVENT, listener);
  }, []);

  const clearPointerStart = () => {
    pointerStartRef.current = null;
  };

  const resetStoryScroll = () => {
    if (storyAreaRef.current) storyAreaRef.current.scrollTop = 0;
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    swipeAtMsRef.current = null;
    if (!event.isPrimary || event.button !== PRIMARY_POINTER_BUTTON) {
      clearPointerStart();
      return;
    }
    pointerStartRef.current = {
      x: event.clientX,
      y: event.clientY,
      isInteractive: isInteractiveTarget(event.target),
    };
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary) return;
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (!start) return;
    const direction = getSwipeDirection(event.clientX - start.x, event.clientY - start.y);
    if (!direction) return;
    swipeAtMsRef.current = event.timeStamp;
    if (start.isInteractive) return;
    if (direction === 'next') goNext();
    else prev();
  };

  const handleStoryClick = (event: MouseEvent<HTMLDivElement>) => {
    const swipeAtMs = swipeAtMsRef.current;
    swipeAtMsRef.current = null;
    if (shouldIgnoreClickAfterSwipe(swipeAtMs, event.timeStamp)) return;
    if (isInteractiveTarget(event.target)) return;
    if (event.clientX > window.innerWidth * TAP_SPLIT_RATIO) goNext();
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
