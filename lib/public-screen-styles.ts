import { FOCUS_RING_CLASS } from './ui-styles';
import { cn } from './utils';

export const AFFILIATION_NOTE = 'Not affiliated with Product Hunt';

export const PUBLIC_SCREEN_CLASS = 'min-h-dvh bg-persona-tint text-persona-ink';

export const SECONDARY_TEXT_CLASS = 'text-persona-ink/70';

export const EYEBROW_CLASS =
  'text-label font-extrabold uppercase tracking-kicker text-persona-ink/70';

export const ACCENT_HIGHLIGHT_CLASS =
  'rounded-xl bg-ph px-2 text-ph-ink box-decoration-clone';

export const INLINE_LINK_CLASS = cn(
  'font-bold text-persona-ink underline underline-offset-4 decoration-persona-ink/30 transition-colors hover:decoration-persona',
  FOCUS_RING_CLASS,
);

export const AFFILIATION_NOTE_CLASS = 'text-center text-label font-semibold text-persona-ink/70';

export const DIVIDER_CLASS = 'border-t border-persona-ink/10';
