import type { ReactNode } from 'react';

import { CARD_CLASS } from '@/lib/styles/ui-block-styles';
import { cn } from '@/lib/utils';

type TCardProps = {
  children: ReactNode;
  className?: string;
};

const Card = ({ children, className }: TCardProps) => (
  <div className={cn(CARD_CLASS, className)}>{children}</div>
);

export default Card;
