import Image from 'next/image';

import {
  AVATAR_IMAGE_CLASS,
  AVATAR_PLACEHOLDER_CLASS,
  AVATAR_SIZE_STYLES,
  type TAvatarSize,
} from '@/lib/styles/avatar-styles';
import { cn } from '@/lib/utils';

const DECORATIVE_ALT = '';

type TAvatarProps = {
  src: string | null;
  size: TAvatarSize;
  alt?: string;
  className?: string;
  isEager?: boolean;
  isCrossOrigin?: boolean;
};

const Avatar = ({
  src,
  size,
  alt = DECORATIVE_ALT,
  className,
  isEager = false,
  isCrossOrigin = false,
}: TAvatarProps) => {
  const { px, className: sizeClass } = AVATAR_SIZE_STYLES[size];

  if (!src) {
    return (
      <span aria-hidden='true' className={cn(AVATAR_PLACEHOLDER_CLASS, sizeClass, className)} />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={px}
      height={px}
      loading={isEager ? 'eager' : undefined}
      crossOrigin={isCrossOrigin ? 'anonymous' : undefined}
      className={cn(AVATAR_IMAGE_CLASS, sizeClass, className)}
    />
  );
};

export default Avatar;
