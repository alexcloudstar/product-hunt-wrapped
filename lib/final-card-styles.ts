import { getButtonClass, getChipClass, type ButtonVariant } from './ui-styles';
import { cn } from './utils';

export const FINAL_CARD_WIDTH_CLASS = 'w-[min(320px,100%)]';

export const FINAL_CARD_SECTION_GAP_CLASS = 'mt-3';

export const FINAL_CARD_FOOTER_GAP_CLASS = 'mt-2';

export const FINAL_CARD_ACTIONS_CLASS = cn(
  'flex flex-wrap gap-3 mt-[clamp(1rem,3dvh,2rem)]',
  FINAL_CARD_WIDTH_CLASS
);

export const FINAL_CARD_NAV_CLASS = cn(
  'flex flex-wrap gap-3',
  FINAL_CARD_SECTION_GAP_CLASS,
  FINAL_CARD_WIDTH_CLASS
);

export const SHARE_CHIP_ROW_CLASS = 'flex w-full flex-wrap justify-center gap-3';

export const SHARE_CHIP_CLASS = cn(getChipClass(false), 'whitespace-nowrap');

export const PERSONA_TITLE_CLASS =
  'text-[clamp(1.75rem,9vw,3rem)] font-black leading-tight tracking-tight text-balance text-persona-ink';

export const FINAL_CARD_LEAD_VARIANT: ButtonVariant = 'primary';

export const FINAL_CARD_SUPPORT_VARIANT: ButtonVariant = 'secondary';

export const SHARE_CARD_FRAME_CLASS = cn(FINAL_CARD_WIDTH_CLASS, 'bg-persona-tint p-4 text-persona-ink');

export const SHARE_CARD_BODY_CLASS = 'flex flex-col gap-3 p-4';

export const SHARE_CARD_MUTED_CLASS = 'text-xs font-semibold text-persona-ink/70';

export function getFinalCardButtonClass(variant: ButtonVariant): string {
  return cn(getButtonClass(variant), 'flex-1 whitespace-nowrap');
}
