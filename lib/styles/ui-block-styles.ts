import { cn } from '@/lib/utils';

import { STAT_GRID_CLASS as CAPTION_STAT_GRID_CLASS } from './profile-ui';

export type TPersonaIconSize = 'sm' | 'lg';

export type TStatGridVariant = 'boxed' | 'caption';

export type THighlightTone = 'persona' | 'accent';

type TStatGridStyle = {
  grid: string;
  item: string;
  wideItem: string | undefined;
  label: string;
  value: string;
};

const SOFT_SHADOW_CLASS = 'shadow-card';

export const CARD_CLASS = cn('rounded-card bg-white text-persona-ink', SOFT_SHADOW_CLASS);

const STAT_GRID_CLASS = 'grid grid-cols-2 gap-2';
export const STAT_BOX_CLASS = 'min-w-0 rounded-xl bg-persona-tint px-3 py-2.5';
const STAT_BOX_WIDE_CLASS = 'col-span-2';
export const STAT_VALUE_CLASS =
  'block truncate text-xl font-extrabold tabular-nums text-persona-ink';
export const STAT_LABEL_CLASS = 'block truncate text-label font-semibold text-persona-muted';
export const STAT_CAPTION_CLASS =
  'text-fine font-extrabold uppercase tracking-caps text-persona-muted';

const STAT_ITEM_LAYOUT_CLASS = 'flex flex-col-reverse';

const STAT_GRID_STYLES: Record<TStatGridVariant, TStatGridStyle> = {
  boxed: {
    grid: STAT_GRID_CLASS,
    item: cn(STAT_BOX_CLASS, STAT_ITEM_LAYOUT_CLASS),
    wideItem: STAT_BOX_WIDE_CLASS,
    label: STAT_LABEL_CLASS,
    value: STAT_VALUE_CLASS,
  },
  caption: {
    grid: CAPTION_STAT_GRID_CLASS,
    item: cn('min-w-0', STAT_ITEM_LAYOUT_CLASS),
    wideItem: undefined,
    label: STAT_CAPTION_CLASS,
    value: 'break-words text-lg font-black tracking-tight',
  },
};

export const getStatGridStyle = (variant: TStatGridVariant): TStatGridStyle =>
  STAT_GRID_STYLES[variant];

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
export const RANK_ROW_SUBTITLE_CLASS = 'block truncate text-xs text-persona-muted';

export const PILL_BASE_CLASS =
  'inline-flex items-center gap-1.5 rounded-full bg-persona px-3 py-1 text-persona-on';

export const PERSONA_CHIP_CLASS = cn(PILL_BASE_CLASS, 'text-xs font-bold');
export const PERSONA_CHIP_ICON_CLASS = 'size-3.5';

const HIGHLIGHT_BASE_CLASS = 'px-2 box-decoration-clone';

const HIGHLIGHT_TONE_CLASS: Record<THighlightTone, string> = {
  persona: 'rounded-lg bg-persona text-persona-on',
  accent: 'rounded-xl bg-ph text-ph-ink',
};

export const getHighlightClass = (tone: THighlightTone): string =>
  cn(HIGHLIGHT_BASE_CLASS, HIGHLIGHT_TONE_CLASS[tone]);

const PERSONA_ICON_TILE_BASE_CLASS = cn(
  'inline-flex shrink-0 items-center justify-center bg-white text-persona',
  SOFT_SHADOW_CLASS,
);

const PERSONA_ICON_TILE_SIZE_CLASS: Record<TPersonaIconSize, string> = {
  sm: 'size-10 rounded-xl -rotate-6',
  lg: 'size-28 rounded-tile -rotate-6',
};

export const PERSONA_ICON_SIZE_CLASS: Record<TPersonaIconSize, string> = {
  sm: 'size-5',
  lg: 'size-14',
};

export const getPersonaIconTileClass = (size: TPersonaIconSize): string =>
  cn(PERSONA_ICON_TILE_BASE_CLASS, PERSONA_ICON_TILE_SIZE_CLASS[size]);

export const BADGE_CLASS = cn(
  'inline-flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3 text-xs font-bold text-persona-ink',
  SOFT_SHADOW_CLASS,
);
export const BADGE_RANK_CLASS =
  'inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-persona px-1.5 text-label font-extrabold text-persona-on';

export const WRAPPED_MARK_CLASS =
  'inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-extrabold text-persona-ink';
export const WRAPPED_MARK_SQUARE_CLASS =
  'inline-flex size-5 items-center justify-center rounded-md bg-ph text-label font-black leading-none text-ph-ink';
