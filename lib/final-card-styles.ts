export type FinalCardButtonVariant = 'primary' | 'secondary';

export const FINAL_CARD_WIDTH_CLASS = 'w-[min(320px,100%)]';

export const FINAL_CARD_ACTIONS_CLASS = `flex gap-3 mt-[clamp(1rem,3dvh,2rem)] ${FINAL_CARD_WIDTH_CLASS}`;

const BUTTON_BASE_CLASS =
  'flex-1 flex items-center justify-center gap-2 px-4 py-[clamp(0.625rem,1.8dvh,0.875rem)] rounded-xl text-sm font-black shadow-xl active:scale-95 transition-all';

const BUTTON_VARIANT_CLASS: Record<FinalCardButtonVariant, string> = {
  primary: 'bg-[#FF6154] text-white',
  secondary: 'bg-white text-black',
};

export function getFinalCardButtonClass(variant: FinalCardButtonVariant): string {
  return `${BUTTON_BASE_CLASS} ${BUTTON_VARIANT_CLASS[variant]}`;
}
