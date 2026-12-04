import { useRef, useState } from 'react';

import type { TWrapAccount } from '@/app/actions/getUserData';
import { revealYear } from '@/app/actions/revealYear';
import { getRevealFailure, type TRevealFailure } from '@/lib/copy/feedback-messages';
import { addRevealedYear, mergeRevealedYears } from '@/lib/profile-view';
import { shouldRevealYear } from '@/lib/reveal';
import { WRAP_YEAR } from '@/lib/year';

const REVEAL_LOG_MESSAGE = 'Reveal year failed';

export const useRevealRequests = (account: TWrapAccount | null) => {
  const [revealedYears, setRevealedYears] = useState<number[]>([]);
  const [revealFailure, setRevealFailure] = useState<TRevealFailure | null>(null);
  const pendingYearsRef = useRef<Set<number>>(new Set());

  const requestReveal = async (year: number) => {
    const knownRevealedYears = mergeRevealedYears(revealedYears, account?.revealedYears ?? []);
    if (
      pendingYearsRef.current.has(year) ||
      !shouldRevealYear({
        year,
        currentYear: WRAP_YEAR,
        isStatsRemoved: account?.hasOptedOut ?? false,
        revealedYears: knownRevealedYears,
      })
    ) {
      return;
    }

    pendingYearsRef.current.add(year);
    setRevealFailure(null);
    try {
      const result = await revealYear(year);
      if (!result.ok) {
        console.error(REVEAL_LOG_MESSAGE, year, result.error);
        setRevealFailure(getRevealFailure(result.error));
        return;
      }
      setRevealedYears(years => addRevealedYear(years, year));
    } catch (error) {
      console.error(REVEAL_LOG_MESSAGE, year, error);
      setRevealFailure(getRevealFailure('thrown'));
    } finally {
      pendingYearsRef.current.delete(year);
    }
  };

  const clearRevealFailure = () => setRevealFailure(null);

  return { revealedYears, revealFailure, requestReveal, clearRevealFailure };
};
