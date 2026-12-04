import { cn } from './utils';

export type PersonaIconSize = 'sm' | 'lg';

const SOFT_SHADOW_CLASS = 'shadow-card';

export const CARD_CLASS = cn('rounded-card bg-white text-persona-ink', SOFT_SHADOW_CLASS);

export const STAT_GRID_CLASS = 'grid grid-cols-2 gap-2';
export const STAT_BOX_CLASS = 'min-w-0 rounded-xl bg-persona-tint px-3 py-2.5';
export const STAT_BOX_WIDE_CLASS = 'col-span-2';
export const STAT_VALUE_CLASS = 'block truncate text-xl font-extrabold tabular-nums text-persona-ink';
export const STAT_LABEL_CLASS = 'block truncate text-label font-semibold text-persona-ink/70';

const UPVOTE_BOX_BASE_CLASS =
  'flex w-11 shrink-0 flex-col items-center gap-1 rounded-upvote border py-1.5 text-xs font-bold tabular-nums';

export const UPVOTE_TRIANGLE_CLASS = 'size-3 fill-current';

export const PRODUCT_HUNT_MARK_CIRCLE_CLASS = 'fill-white';
export const PRODUCT_HUNT_MARK_LETTER_CLASS = 'fill-ph-ink';

export const getUpvoteBoxClass = (isActive: boolean): string =>
  cn(
    UPVOTE_BOX_BASE_CLASS,
    isActive
      ? 'border-persona bg-persona text-persona-on'
      : 'border-persona-ink/15 bg-white text-persona-ink',
  );

const RANK_ROW_BASE_CLASS = 'flex items-center gap-3 rounded-2xl p-3';

export const getRankRowClass = (isHighlighted: boolean): string =>
  cn(RANK_ROW_BASE_CLASS, isHighlighted ? 'bg-persona-tint ring-2 ring-persona' : 'bg-white');

export const RANK_ROW_BODY_CLASS = 'min-w-0 flex-1';
export const RANK_ROW_TITLE_CLASS = 'block truncate text-sm font-bold text-persona-ink';
export const RANK_ROW_SUBTITLE_CLASS = 'block truncate text-xs text-persona-ink/70';

export const PERSONA_CHIP_CLASS =
  'inline-flex items-center gap-1.5 rounded-full bg-persona px-3 py-1 text-xs font-bold text-persona-on';
export const PERSONA_CHIP_ICON_CLASS = 'size-3.5';

const PERSONA_ICON_TILE_BASE_CLASS = cn(
  'inline-flex shrink-0 items-center justify-center bg-white text-persona',
  SOFT_SHADOW_CLASS,
);

const PERSONA_ICON_TILE_SIZE_CLASS: Record<PersonaIconSize, string> = {
  sm: 'size-10 rounded-xl -rotate-6',
  lg: 'size-28 rounded-tile -rotate-6',
};

export const PERSONA_ICON_SIZE_CLASS: Record<PersonaIconSize, string> = {
  sm: 'size-5',
  lg: 'size-14',
};

export const getPersonaIconTileClass = (size: PersonaIconSize): string =>
  cn(PERSONA_ICON_TILE_BASE_CLASS, PERSONA_ICON_TILE_SIZE_CLASS[size]);

export const BADGE_CLASS = cn(
  'inline-flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3 text-xs font-bold text-persona-ink',
  SOFT_SHADOW_CLASS,
);
export const BADGE_RANK_CLASS =
  'inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-persona px-1.5 text-label font-extrabold text-persona-on';

export const WRAPPED_MARK_CLASS = 'inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-extrabold text-persona-ink';
export const WRAPPED_MARK_SQUARE_CLASS =
  'inline-flex size-5 items-center justify-center rounded-md bg-ph text-label font-black leading-none text-ph-ink';
