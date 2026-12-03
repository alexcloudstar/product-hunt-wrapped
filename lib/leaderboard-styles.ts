import { getChipClass } from './ui-styles';
import { cn } from './utils';

export const FILTER_LIST_CLASS = 'flex flex-wrap gap-2';

export const PERSONA_LIST_CLASS = cn(FILTER_LIST_CLASS, 'lg:flex-col lg:flex-nowrap lg:gap-1.5');

export const LEADERBOARD_CELL_X_CLASS = 'px-3 min-[400px]:px-4';

export const LEADERBOARD_RANK_CELL_CLASS = 'w-9 pl-3 pr-1 min-[400px]:w-12 min-[400px]:pl-4';

export const LEADERBOARD_TITLE_CLASS =
  'text-[clamp(1.75rem,10vw,2.25rem)] lg:text-[1.75rem] font-black italic uppercase tracking-tighter leading-none';

const PERSONA_ROW_CLASS = 'max-w-full lg:w-full lg:justify-between lg:rounded-lg lg:px-4';

export function getPersonaItemClass(isSelected: boolean): string {
  return cn(getChipClass(isSelected), PERSONA_ROW_CLASS);
}
