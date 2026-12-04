import { cn } from '@/lib/utils';

import { getHighlightClass } from './ui-block-styles';
import { FOCUS_RING_CLASS } from './ui-styles';

export const AFFILIATION_NOTE = 'Not affiliated with Product Hunt';

export const PUBLIC_SCREEN_CLASS = 'min-h-dvh bg-persona-tint text-persona-ink';

export const EYEBROW_CLASS =
  'text-label font-extrabold uppercase tracking-kicker text-persona-muted';

export const ACCENT_HIGHLIGHT_CLASS = getHighlightClass('accent');

export const INLINE_LINK_CLASS = cn(
  'font-bold text-persona-ink underline underline-offset-4 decoration-persona-ink/30 transition-colors hover:decoration-persona',
  FOCUS_RING_CLASS,
);

export const AFFILIATION_NOTE_CLASS = 'text-center text-label font-semibold text-persona-muted';

export const DIVIDER_CLASS = 'border-t border-persona-ink/10';
