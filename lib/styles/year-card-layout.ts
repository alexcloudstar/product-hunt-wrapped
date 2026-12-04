export type TYearCardVariant = 'compact' | 'full' | 'responsive';

const SHOWN_CLASS = 'contents';
const HIDDEN_ON_MOBILE_CLASS = 'hidden lg:contents';
const HIDDEN_ON_DESKTOP_CLASS = 'lg:hidden';
const COMPACT_PADDING_CLASS = 'p-5';
const FULL_PADDING_CLASS = 'p-6';
const RESPONSIVE_PADDING_CLASS = 'p-6 lg:p-5';
const COMPACT_TITLE_CLASS = 'text-3xl';
const FULL_TITLE_CLASS = 'text-4xl @xl:text-5xl';
const RESPONSIVE_TITLE_CLASS = 'text-4xl @xl:text-5xl lg:text-3xl';

export const getMobileVisibilityClass = (isShownOnMobile: boolean): string =>
  isShownOnMobile ? SHOWN_CLASS : HIDDEN_ON_MOBILE_CLASS;

export const getPastCardVariant = (pastVariant: TYearCardVariant): TYearCardVariant =>
  pastVariant === 'compact' ? 'responsive' : pastVariant;

export const getYearCardPaddingClass = (variant: TYearCardVariant): string => {
  if (variant === 'compact') return COMPACT_PADDING_CLASS;
  return variant === 'full' ? FULL_PADDING_CLASS : RESPONSIVE_PADDING_CLASS;
};

export const getYearCardTitleClass = (variant: TYearCardVariant): string => {
  if (variant === 'compact') return COMPACT_TITLE_CLASS;
  return variant === 'full' ? FULL_TITLE_CLASS : RESPONSIVE_TITLE_CLASS;
};

export const shouldRenderStat = (variant: TYearCardVariant, isFullOnly: boolean): boolean =>
  variant !== 'compact' || !isFullOnly;

export const getStatVisibilityClass = (
  variant: TYearCardVariant,
  isFullOnly: boolean,
): string | undefined =>
  variant === 'responsive' && isFullOnly ? HIDDEN_ON_DESKTOP_CLASS : undefined;
