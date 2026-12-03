import { getPersonaLabel, selectPersona, type Persona } from './personas';
import type { YearStats } from './year-stats';
import { summarizeYearStats } from './year-summary';

export type PersonaShift = { lead: string; name: string };

const UNEARNED_PERSONA = 'RISING';
const SHIFT_ARROW = '→';
const STILL_PREFIX = 'Still';
const VOWEL_START = /^[aeiou]/i;
const NO_THUMBNAIL = null;

const getYearPersona = (stats: YearStats): Persona =>
  selectPersona(summarizeYearStats(stats, NO_THUMBNAIL));

const getArticle = (name: string): string => (VOWEL_START.test(name) ? 'an' : 'a');

export function getPersonaShift(previous: YearStats, current: YearStats): PersonaShift | null {
  const from = getYearPersona(previous);
  const to = getYearPersona(current);
  if (from.key === UNEARNED_PERSONA || to.key === UNEARNED_PERSONA) return null;

  const name = getPersonaLabel(to);
  const lead =
    from.key === to.key
      ? `${STILL_PREFIX} ${getArticle(name)}`
      : `${getPersonaLabel(from)} ${SHIFT_ARROW}`;
  return { lead, name };
}

export const formatPersonaShift = ({ lead, name }: PersonaShift): string => `${lead} ${name}`;
