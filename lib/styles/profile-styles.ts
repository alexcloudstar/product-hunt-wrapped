import { cn } from '@/lib/utils';

import { ERROR_COLOR_CLASS } from './ui-styles';

export const PROFILE_PAGE_CLASS =
  'min-h-dvh select-text bg-persona-tint px-5 pt-6 pb-safe-bottom-loose text-persona-ink lg:px-10 lg:py-9';

export const PERSONA_RING_CLASS = 'ring-2 ring-persona-ink';

export const ERROR_TEXT_CLASS = cn('text-xs font-bold', ERROR_COLOR_CLASS);
