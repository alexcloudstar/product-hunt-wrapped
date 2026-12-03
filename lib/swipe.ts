export const SWIPE_MIN_DISTANCE = 50;
export const SWIPE_AXIS_RATIO = 1.5;
const SWIPE_CLICK_GUARD_MS = 500;

export type SwipeDirection = 'next' | 'prev';

export function getSwipeDirection(
  dx: number,
  dy: number
): SwipeDirection | null {
  if (Math.abs(dx) < SWIPE_MIN_DISTANCE) return null;
  if (Math.abs(dx) < SWIPE_AXIS_RATIO * Math.abs(dy)) return null;
  return dx < 0 ? 'next' : 'prev';
}

export function shouldIgnoreClickAfterSwipe(
  swipeAtMs: number | null,
  clickAtMs: number
): boolean {
  if (swipeAtMs === null) return false;
  const elapsedMs = clickAtMs - swipeAtMs;
  return elapsedMs >= 0 && elapsedMs <= SWIPE_CLICK_GUARD_MS;
}
