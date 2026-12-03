import type { SwipeDirection } from './swipe';

export type StoryKeyInput = {
  key: string;
  hasModifier: boolean;
  isOnControl: boolean;
};

const KEY_DIRECTIONS: Record<string, SwipeDirection> = {
  ArrowRight: 'next',
  ' ': 'next',
  PageDown: 'next',
  ArrowLeft: 'prev',
  PageUp: 'prev',
};

const CONTROL_SELECTOR = 'a, button, input, textarea, select, [contenteditable="true"]';

export function getKeyDirection({
  key,
  hasModifier,
  isOnControl,
}: StoryKeyInput): SwipeDirection | null {
  if (hasModifier || isOnControl) return null;
  return KEY_DIRECTIONS[key] ?? null;
}

export function isControlTarget(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest(CONTROL_SELECTOR) !== null;
}
