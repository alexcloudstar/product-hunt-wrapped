import { getSharePercent, isRaritySample, MIN_SHOWN_PERCENT } from './leaderboard';
import type { TPersonaSummary } from './leaderboard-query';
import { getPersonaLabel, type TPersona, type TPersonaKey } from './personas';
import { isRevealableYear } from './reveal';
import { getLaunchYear, type TLaunch } from './year-stats';

export type TPersonaTally = { total: number; counts: Partial<Record<TPersonaKey, number>> };

export type TPersonaRarity = Record<number, TPersonaTally>;

const RARE_SHARE_MAX_PERCENT = 20;
const PLURAL_SUFFIX = 's';
const RARE_PREFIX = 'Only ';
const UNDER_MIN_SHARE = 'Under 1%';
const NO_RARITY: TPersonaRarity = {};

export function toPersonaTally({ total, personaCounts }: TPersonaSummary): TPersonaTally {
  const counts: TPersonaTally['counts'] = Object.fromEntries(
    personaCounts.map(({ key, count }) => [key, count]),
  );
  return { total, counts };
}

const formatShare = (percent: number): string => {
  if (percent < MIN_SHOWN_PERCENT) return UNDER_MIN_SHARE;
  const share = `${percent}%`;
  return percent <= RARE_SHARE_MAX_PERCENT ? `${RARE_PREFIX}${share}` : share;
};

export function getPersonaRarityLine(
  persona: Pick<TPersona, 'key' | 'name'>,
  tally: TPersonaTally | undefined,
): string | null {
  if (tally === undefined || !isRaritySample(tally.total)) return null;
  const count = tally.counts[persona.key] ?? 0;
  if (count === 0) return null;

  const share = formatShare(getSharePercent(count, tally.total));
  return `${share} of makers are ${getPersonaLabel(persona)}${PLURAL_SUFFIX}`;
}

export const getRarityYears = (launches: TLaunch[], currentYear: number): number[] =>
  [...new Set(launches.map(getLaunchYear))].filter(year => isRevealableYear(year, currentYear));

export async function loadPersonaRarity(
  years: number[],
  readSummary: (year: number) => Promise<TPersonaSummary>,
  reportError: (error: unknown) => void,
): Promise<TPersonaRarity> {
  try {
    const tallies = await Promise.all(
      years.map(async year => [year, toPersonaTally(await readSummary(year))] as const),
    );
    return Object.fromEntries(tallies);
  } catch (error) {
    reportError(error);
    return NO_RARITY;
  }
}
