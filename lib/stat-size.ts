export const LONG_STAT_DIGITS = 6;

export type StatSize = 'regular' | 'long';

export function getStatSize(value: number): StatSize {
  const digitCount = String(Math.abs(Math.trunc(value))).length;
  return digitCount >= LONG_STAT_DIGITS ? 'long' : 'regular';
}
