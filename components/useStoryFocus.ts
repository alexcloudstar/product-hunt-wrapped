import { useCallback, useEffect, useRef } from 'react';
import type { FocusEvent } from 'react';

import {
  getFocusInsideStoryAfterBlur,
  isOutsideStory,
  shouldRestoreStoryFocus,
} from '@/lib/story-focus';

export const useStoryFocus = (step: number) => {
  const regionRef = useRef<HTMLElement | null>(null);
  const isFocusInsideRef = useRef(false);

  useEffect(() => {
    if (isOutsideStory(step)) isFocusInsideRef.current = false;
  }, [step]);

  const setRegion = useCallback((node: HTMLElement | null) => {
    regionRef.current = node;
    if (node && shouldRestoreStoryFocus(isFocusInsideRef.current)) {
      node.focus({ preventScroll: true });
    }
  }, []);

  const handleFocus = useCallback(() => {
    isFocusInsideRef.current = true;
  }, []);

  const handleBlur = useCallback((event: FocusEvent<HTMLElement>) => {
    const target = event.relatedTarget;
    isFocusInsideRef.current = getFocusInsideStoryAfterBlur({
      wasInside: isFocusInsideRef.current,
      movedInside:
        target instanceof Node ? event.currentTarget.contains(target) : null,
    });
  }, []);

  return { setRegion, handleFocus, handleBlur };
};
