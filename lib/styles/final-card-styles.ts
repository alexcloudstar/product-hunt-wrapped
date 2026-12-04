import { cn } from '@/lib/utils';

import { getButtonClass, getChipClass, type TButtonVariant } from './ui-styles';

export const FINAL_CARD_WIDTH_CLASS = 'w-final-card';

export const FINAL_CARD_SECTION_GAP_CLASS = 'mt-3';

export const FINAL_CARD_FOOTER_GAP_CLASS = 'mt-2';

export const FINAL_CARD_CONTROLS_CLASS = cn('flex flex-col px-4', FINAL_CARD_WIDTH_CLASS);

export const FINAL_CARD_ACTIONS_CLASS = 'flex flex-wrap gap-3 mt-card-actions';

export const FINAL_CARD_NAV_CLASS = cn('flex flex-wrap gap-3', FINAL_CARD_SECTION_GAP_CLASS);

export const SHARE_CHIP_ROW_CLASS = 'flex w-full flex-wrap gap-2';

export const SHARE_CHIP_CLASS = cn(getChipClass(false), 'flex-1 whitespace-nowrap');

export const FINAL_CARD_LEAD_VARIANT: TButtonVariant = 'primary';

export const FINAL_CARD_SUPPORT_VARIANT: TButtonVariant = 'secondary';

export const SHARE_CARD_FRAME_CLASS = cn(
  FINAL_CARD_WIDTH_CLASS,
  'bg-persona-tint p-4 text-persona-ink',
);

export const SHARE_CARD_BODY_CLASS = 'flex flex-col gap-3 p-4';

export const SHARE_CARD_MUTED_CLASS = 'text-xs font-semibold text-persona-muted';

export const SHARE_CARD_FOOTER_CLASS =
  'flex flex-wrap items-center justify-between gap-x-3 gap-y-1';

export const SHARE_CARD_LINK_CLASS = cn(SHARE_CARD_MUTED_CLASS, 'min-w-0 break-all text-caption');

export function getFinalCardButtonClass(variant: TButtonVariant): string {
  return cn(getButtonClass(variant), 'flex-1 whitespace-nowrap');
}
