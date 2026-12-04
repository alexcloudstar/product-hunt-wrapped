import type { SVGProps } from 'react';

import {
  PRODUCT_HUNT_MARK_CIRCLE_CLASS,
  PRODUCT_HUNT_MARK_LETTER_CLASS,
} from '@/lib/ui-block-styles';

type TProductHuntMarkProps = Omit<SVGProps<SVGSVGElement>, 'width' | 'height'> & {
  size?: number;
};

const DEFAULT_SIZE = 24;
const VIEW_BOX = '0 0 24 24';
const CIRCLE_CENTER = 12;
const CIRCLE_RADIUS = 12;
const LETTER_PATH =
  'M9 6.5H13.25A3.25 3.25 0 0 1 13.25 13H11.2V17.5H9ZM11.2 8.6V10.9H13.25A1.15 1.15 0 0 0 13.25 8.6Z';

const ProductHuntMark = ({
  size = DEFAULT_SIZE,
  className,
  'aria-hidden': ariaHidden = true,
  ...props
}: TProductHuntMarkProps) => (
  <svg
    xmlns='http://www.w3.org/2000/svg'
    viewBox={VIEW_BOX}
    width={size}
    height={size}
    aria-hidden={ariaHidden}
    className={className}
    {...props}
  >
    <circle
      cx={CIRCLE_CENTER}
      cy={CIRCLE_CENTER}
      r={CIRCLE_RADIUS}
      className={PRODUCT_HUNT_MARK_CIRCLE_CLASS}
    />
    <path
      fillRule='evenodd'
      d={LETTER_PATH}
      className={PRODUCT_HUNT_MARK_LETTER_CLASS}
    />
  </svg>
);

export default ProductHuntMark;
