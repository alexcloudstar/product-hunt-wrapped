import { FOCUS_RING_CLASS, getChipClass } from './ui-styles';
import { cn } from './utils';

export const FILTER_LIST_CLASS = 'flex flex-wrap gap-2';

export const PERSONA_LIST_CLASS = cn(FILTER_LIST_CLASS, 'lg:flex-col lg:flex-nowrap lg:gap-1.5');

export const LEADERBOARD_TITLE_CLASS =
  'text-[clamp(1.75rem,10vw,2.25rem)] lg:text-[1.75rem] font-extrabold tracking-tight leading-tight text-persona-ink';

export const LEADERBOARD_LIST_CLASS = 'flex flex-col gap-2';

export const LEADERBOARD_RANK_CLASS =
  'w-6 shrink-0 text-center text-sm font-extrabold tabular-nums text-persona-ink/70 min-[400px]:w-8';

export const LEADERBOARD_MAKER_LINK_CLASS = cn(
  'flex min-w-0 flex-1 items-center gap-3 rounded-xl',
  FOCUS_RING_CLASS,
);

export const LEADERBOARD_AVATAR_CLASS = 'size-9 shrink-0 rounded-full bg-persona-tint';

export const LEADERBOARD_MAKER_TEXT_CLASS = 'flex min-w-0 flex-col items-start gap-0.5';

export const LEADERBOARD_NAME_LINE_CLASS = 'flex min-w-0 max-w-full items-center gap-1.5';

export const LEADERBOARD_NAME_CLASS = 'min-w-0 truncate text-sm font-bold text-persona-ink';

export const LEADERBOARD_USERNAME_CLASS = 'block max-w-full truncate text-xs text-persona-ink/70';

export const LEADERBOARD_CHIP_LINE_CLASS = 'mt-1 flex max-w-full';

export const LEADERBOARD_METRICS_CLASS = 'flex shrink-0 items-center gap-3 lg:gap-5';

export const LEADERBOARD_METRIC_CLASS = 'flex w-14 flex-col items-end text-right';

export const LEADERBOARD_METRIC_VALUE_CLASS =
  'text-sm font-extrabold tabular-nums text-persona-ink';

export const LEADERBOARD_METRIC_UNIT_CLASS = 'text-[10px] font-semibold text-persona-ink/70';

export const VIEWER_LABEL = 'You';

export const VIEWER_PILL_CLASS =
  'shrink-0 rounded-full bg-ph px-2 py-0.5 text-[10px] font-extrabold leading-none text-ph-ink';

export const PERSONA_DOT_CLASS = 'size-2 shrink-0 rounded-full bg-persona';

export const PERSONA_ITEM_LABEL_CLASS = 'flex min-w-0 items-center gap-1.5';

const LEADERBOARD_ROW_BASE_CLASS = 'flex items-center gap-2 rounded-2xl bg-white p-3 min-[400px]:gap-3';
const VIEWER_ROW_CLASS = 'ring-2 ring-ph';
const AVATAR_RING_CLASS = 'ring-2 ring-persona';
const PERSONA_ROW_CLASS = 'max-w-full lg:w-full lg:justify-between lg:rounded-lg lg:px-4';

export function getLeaderboardRowClass(isViewer: boolean): string {
  return cn(LEADERBOARD_ROW_BASE_CLASS, isViewer && VIEWER_ROW_CLASS);
}

export function getAvatarRingClass(): string {
  return AVATAR_RING_CLASS;
}

export function getPersonaItemClass(isSelected: boolean): string {
  return cn(getChipClass(isSelected), PERSONA_ROW_CLASS);
}
