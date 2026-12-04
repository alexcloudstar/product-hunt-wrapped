import { cn } from '@/lib/utils';

export type TButtonVariant = 'primary' | 'accent' | 'secondary';

export const ICON_SIZE_PX = { xs: 12, sm: 14, md: 16, lg: 20 } as const;

export const FOCUS_RING_CLASS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-persona-ink';

const BUTTON_BASE_CLASS = cn(
  'h-10 lg:h-9 inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 text-control font-black leading-none transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-60',
  FOCUS_RING_CLASS,
);

const BUTTON_VARIANT_CLASS: Record<TButtonVariant, string> = {
  primary: 'bg-persona text-persona-on hover:brightness-95',
  accent: 'bg-ph text-ph-ink hover:brightness-95',
  secondary: 'bg-white text-persona-ink ring-1 ring-persona-ink/10 hover:bg-persona-tint',
};

const CHIP_BASE_CLASS = cn(
  'h-8 inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-black leading-none transition-colors',
  FOCUS_RING_CLASS,
);

const CHIP_SELECTED_CLASS = 'bg-persona text-persona-on';
const CHIP_IDLE_CLASS =
  'bg-white text-persona-muted ring-1 ring-persona-ink/10 hover:text-persona-ink';

export const TEXT_LINK_CLASS = cn(
  'inline-flex items-center py-1 text-xs font-bold text-persona-muted underline underline-offset-4 decoration-persona-ink/30 transition-colors hover:text-persona-ink',
  FOCUS_RING_CLASS,
);

export const ERROR_COLOR_CLASS = 'text-red-700';

export const SHOW_ON_FOCUS_CLASS = 'sr-only focus-within:not-sr-only';

export function getButtonClass(variant: TButtonVariant): string {
  return cn(BUTTON_BASE_CLASS, BUTTON_VARIANT_CLASS[variant]);
}

export function getChipClass(isSelected: boolean): string {
  return cn(CHIP_BASE_CLASS, isSelected ? CHIP_SELECTED_CLASS : CHIP_IDLE_CLASS);
}
