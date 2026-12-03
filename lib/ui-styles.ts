import { cn } from './utils';

export type ButtonVariant = 'primary' | 'accent' | 'secondary';

export const FOCUS_RING_CLASS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6154]';

const BUTTON_BASE_CLASS = cn(
  'h-10 lg:h-9 inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 text-[13px] font-black leading-none transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-60',
  FOCUS_RING_CLASS
);

const BUTTON_VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: 'bg-white text-black hover:bg-white/90',
  accent: 'bg-[#FF6154] text-white hover:bg-[#FF6154]/90',
  secondary: 'bg-white/8 text-white hover:bg-white/12',
};

const CHIP_BASE_CLASS = cn(
  'h-8 inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-black leading-none transition-colors',
  FOCUS_RING_CLASS
);

const CHIP_SELECTED_CLASS = 'bg-white text-black';
const CHIP_IDLE_CLASS = 'bg-white/5 text-white/55 hover:text-white/85';

export const TEXT_LINK_CLASS = cn(
  'inline-flex items-center py-1 text-xs font-bold text-white/50 underline underline-offset-4 decoration-white/20 transition-colors hover:text-white/70',
  FOCUS_RING_CLASS
);

export const SHOW_ON_FOCUS_CLASS = 'sr-only focus-within:not-sr-only';

export function getButtonClass(variant: ButtonVariant): string {
  return cn(BUTTON_BASE_CLASS, BUTTON_VARIANT_CLASS[variant]);
}

export function getChipClass(isSelected: boolean): string {
  return cn(CHIP_BASE_CLASS, isSelected ? CHIP_SELECTED_CLASS : CHIP_IDLE_CLASS);
}
