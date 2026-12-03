import {
  countPersonas,
  getSharePercent,
  isRaritySample,
  MIN_SHOWN_PERCENT,
  toLeaderboardEntries,
  type LeaderboardMaker,
} from './leaderboard';
import { getPersonaLabel, type Persona, type PersonaKey } from './personas';
import { isRevealableYear } from './reveal';
import { getLaunchYear, type Launch } from './year-stats';

export type PersonaTally = { total: number; counts: Partial<Record<PersonaKey, number>> };

export type PersonaRarity = Record<number, PersonaTally>;

const RARE_SHARE_MAX_PERCENT = 20;
const PLURAL_SUFFIX = 's';
const RARE_PREFIX = 'Only ';
const UNDER_MIN_SHARE = 'Under 1%';
const NO_RARITY: PersonaRarity = {};

export function tallyPersonas(pool: LeaderboardMaker[]): PersonaTally {
  const entries = toLeaderboardEntries(pool);
  const counts: PersonaTally['counts'] = Object.fromEntries(
    countPersonas(entries).map(({ key, count }) => [key, count]),
  );
  return { total: entries.length, counts };
}

const formatShare = (percent: number): string => {
  if (percent < MIN_SHOWN_PERCENT) return UNDER_MIN_SHARE;
  const share = `${percent}%`;
  return percent <= RARE_SHARE_MAX_PERCENT ? `${RARE_PREFIX}${share}` : share;
};

export function getPersonaRarityLine(
  persona: Pick<Persona, 'key' | 'name'>,
  tally: PersonaTally | undefined,
): string | null {
  if (tally === undefined || !isRaritySample(tally.total)) return null;
  const count = tally.counts[persona.key] ?? 0;
  if (count === 0) return null;

  const share = formatShare(getSharePercent(count, tally.total));
  return `${share} of makers are ${getPersonaLabel(persona)}${PLURAL_SUFFIX}`;
}

export const getRarityYears = (launches: Launch[], currentYear: number): number[] =>
  [...new Set(launches.map(getLaunchYear))].filter((year) => isRevealableYear(year, currentYear));

export async function loadPersonaRarity(
  years: number[],
  readPool: (year: number) => Promise<LeaderboardMaker[]>,
  reportError: (error: unknown) => void,
): Promise<PersonaRarity> {
  try {
    const tallies = await Promise.all(
      years.map(async (year) => [year, tallyPersonas(await readPool(year))] as const),
    );
    return Object.fromEntries(tallies);
  } catch (error) {
    reportError(error);
    return NO_RARITY;
  }
}
