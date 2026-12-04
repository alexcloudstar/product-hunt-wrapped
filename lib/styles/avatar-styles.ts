export type TAvatarSize = 'sm' | 'md' | 'lg' | 'xl';

type TAvatarSizeStyle = {
  px: number;
  className: string;
};

export const AVATAR_SIZE_STYLES: Record<TAvatarSize, TAvatarSizeStyle> = {
  sm: { px: 36, className: 'size-9' },
  md: { px: 44, className: 'size-11' },
  lg: { px: 56, className: 'size-12 lg:size-14' },
  xl: { px: 64, className: 'size-12 lg:size-16' },
};

export const AVATAR_IMAGE_CLASS = 'shrink-0 rounded-full object-cover';

export const AVATAR_PLACEHOLDER_CLASS = 'shrink-0 rounded-full bg-persona/20';
