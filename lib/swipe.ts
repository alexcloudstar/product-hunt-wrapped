export const SWIPE_MIN_DISTANCE = 50;
export const SWIPE_AXIS_RATIO = 1.5;

export type SwipeDirection = 'next' | 'prev';

export function getSwipeDirection(
  dx: number,
  dy: number
): SwipeDirection | null {
  if (Math.abs(dx) < SWIPE_MIN_DISTANCE) return null;
  if (Math.abs(dx) < SWIPE_AXIS_RATIO * Math.abs(dy)) return null;
  return dx < 0 ? 'next' : 'prev';
}
