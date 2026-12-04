import { cn } from '@/lib/utils';

import { FOCUS_RING_CLASS } from './ui-styles';

export const ROADMAP_ICON_SIZE_PX = { sm: 14, md: 16 } as const;
export const SUBMIT_ICON_STROKE_WIDTH = 3;

export const ROADMAP_SCREEN_CLASS = 'selection:bg-ph selection:text-ph-ink';
export const ROADMAP_CONTAINER_CLASS = 'relative max-w-5xl mx-auto px-5 py-8 sm:px-8 sm:py-12';

export const ROADMAP_NAV_CLASS = 'flex justify-between items-start gap-4 mb-12 sm:mb-20';
export const EXIT_LINK_CLASS = 'group';
export const EXIT_ICON_CLASS = 'group-hover:-translate-x-1 transition-transform';
export const VERSION_BLOCK_CLASS = 'text-right';
export const VERSION_LABEL_CLASS = 'text-xs font-extrabold leading-none mb-1 text-persona-ink';
export const STATUS_LABEL_CLASS = 'text-caption uppercase tracking-widest text-persona-muted';

export const HERO_SECTION_CLASS = 'grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-16 mb-16 sm:mb-24';
export const HERO_TITLE_CLASS = 'text-hero font-extrabold leading-hero tracking-tighter';
export const HERO_ASIDE_CLASS = 'flex flex-col justify-end gap-8';
export const HERO_INTRO_CLASS = 'text-sm leading-relaxed max-w-sm text-persona-muted';

export const SUGGESTION_FORM_CLASS = 'relative group flex flex-col gap-4';
export const SUGGESTION_FIELD_CLASS = 'flex flex-col';
export const SUGGESTION_LABEL_CLASS = 'mb-2 ml-1';
export const SUGGESTION_CONTROLS_CLASS = 'relative flex flex-col gap-3 sm:block';
export const SUGGESTION_INPUT_CLASS =
  'w-full min-w-0 rounded-xl border border-persona-ink/15 bg-white p-4 text-base font-semibold text-persona-ink transition-all placeholder:text-persona-muted disabled:opacity-50 sm:pr-36 sm:text-lg';
export const SUBMIT_BUTTON_CLASS =
  'w-full sm:absolute sm:right-2 sm:top-1/2 sm:w-auto sm:-translate-y-1/2';
export const SUBMIT_SPINNER_CLASS = 'animate-spin';
export const SUGGESTION_NOTICE_CLASS = 'px-1';
export const SUGGESTION_NOTE_CLASS =
  'text-caption uppercase tracking-widest px-1 text-persona-muted';

export const IDEA_LIST_CLASS = 'flex flex-col gap-2';
export const IDEA_ROW_CLASS = 'flex flex-col gap-1.5';
export const IDEA_INDEX_CLASS =
  'w-7 shrink-0 text-sm font-extrabold tabular-nums text-persona-muted';
export const IDEA_TITLE_CLASS =
  'text-sm font-bold leading-snug text-persona-ink wrap-anywhere sm:text-base';
export const IDEA_META_CLASS = 'mt-1.5 flex flex-wrap items-center gap-2';
export const IDEA_STATUS_CLASS =
  'rounded-full bg-persona-tint px-2 py-0.5 text-caption font-bold text-persona-ink';
export const IDEA_CODE_CLASS =
  'text-caption font-semibold uppercase tracking-widest text-persona-muted';
export const IDEA_NOTICE_CLASS = 'px-3 text-right';
export const VOTE_BUTTON_CLASS = cn(
  'shrink-0 rounded-upvote transition-transform enabled:hover:-translate-y-0.5 active:scale-95 disabled:cursor-default',
  FOCUS_RING_CLASS,
);
export const VOTE_PENDING_CLASS = 'animate-pulse';

export const ROADMAP_FOOTER_CLASS =
  'mt-24 grid grid-cols-2 md:grid-cols-4 gap-8 pt-8 text-caption font-extrabold uppercase';
export const FOOTER_BLOCK_CLASS = 'space-y-2';
export const FOOTER_CREDIT_CLASS = 'space-y-2 md:col-span-2 text-right';
export const LOAD_BAR_TRACK_CLASS = 'h-1 w-full overflow-hidden rounded-full bg-persona-ink/10';
export const LOAD_BAR_FILL_CLASS = 'h-full w-1/4 rounded-full bg-persona';

export const NOTICE_CLASS = 'text-xs leading-relaxed';
export const NOTICE_LABEL_CLASS =
  'mr-2 rounded-md px-1.5 py-0.5 font-extrabold uppercase tracking-widest';
export const NOTICE_MESSAGE_CLASS = 'text-persona-ink';
export const NOTICE_TONE_CLASS = {
  error: 'bg-ph text-ph-ink',
  success: 'bg-white text-persona-ink ring-1 ring-persona-ink/15',
} as const;
