export const MARQUEE_MAKER_LIMIT = 50;
export const MIN_MARQUEE_DURATION_SECONDS = 20;
export const NAME_MARQUEE_SECONDS_PER_ITEM = 5;
export const RECAP_MARQUEE_SECONDS_PER_ITEM = 8;

export function getMarqueeDurationSeconds(
  itemCount: number,
  secondsPerItem: number
): number {
  return Math.max(MIN_MARQUEE_DURATION_SECONDS, itemCount * secondsPerItem);
}
