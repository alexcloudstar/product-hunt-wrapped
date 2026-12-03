import { getChipClass } from './ui-styles';
import { cn } from './utils';

export const FILTER_LIST_CLASS = 'flex flex-wrap gap-1.5';

export const PERSONA_LIST_CLASS = cn(FILTER_LIST_CLASS, 'lg:flex-col lg:flex-nowrap lg:gap-1');

export const LEADERBOARD_TITLE_CLASS =
  'text-[clamp(1.75rem,10vw,2.25rem)] lg:text-[1.75rem] font-black italic uppercase tracking-tighter leading-none';

const PERSONA_ROW_CLASS = 'max-w-full lg:w-full lg:justify-between lg:rounded-lg';

export function getPersonaItemClass(isSelected: boolean): string {
  return cn(getChipClass(isSelected), PERSONA_ROW_CLASS);
}
