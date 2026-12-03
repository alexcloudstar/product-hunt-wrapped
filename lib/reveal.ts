export const FIRST_WRAP_YEAR = 2013;

type RevealDecisionInput = {
  year: number;
  currentYear: number;
  isStatsRemoved: boolean;
};

export function shouldRevealYear({
  year,
  currentYear,
  isStatsRemoved,
}: RevealDecisionInput): boolean {
  return year === currentYear && !isStatsRemoved;
}

export function isRevealableYear(
  year: unknown,
  currentYear: number,
): year is number {
  return (
    typeof year === 'number' &&
    Number.isInteger(year) &&
    year >= FIRST_WRAP_YEAR &&
    year <= currentYear
  );
}
