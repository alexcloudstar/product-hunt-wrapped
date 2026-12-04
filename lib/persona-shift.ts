import { getPersonaLabel, selectPersona, type TPersona } from './personas';
import type { TYearStats } from './year-stats';
import { summarizeYearStats } from './year-summary';

export type TPersonaShift = { lead: string; name: string; hasChanged: boolean };

const UNEARNED_PERSONA = 'RISING';
const STILL_PREFIX = 'Still';
const VOWEL_START = /^[aeiou]/i;
const NO_THUMBNAIL = null;

const getYearPersona = (stats: TYearStats): TPersona =>
  selectPersona(summarizeYearStats(stats, NO_THUMBNAIL));

const getArticle = (name: string): string => (VOWEL_START.test(name) ? 'an' : 'a');

export function getPersonaShift(previous: TYearStats, current: TYearStats): TPersonaShift | null {
  const from = getYearPersona(previous);
  const to = getYearPersona(current);
  if (from.key === UNEARNED_PERSONA || to.key === UNEARNED_PERSONA) return null;

  const name = getPersonaLabel(to);
  const hasChanged = from.key !== to.key;
  const lead = hasChanged ? getPersonaLabel(from) : `${STILL_PREFIX} ${getArticle(name)}`;
  return { lead, name, hasChanged };
}
