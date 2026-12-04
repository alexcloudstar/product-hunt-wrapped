import { shouldAnimateMarquee } from './marquee';

type TMarqueeLayout = 'animated' | 'wrapped' | 'clipped';

type TMarqueeLayoutInput = {
  itemCount: number;
  isReducedMotion: boolean;
  isDecorative: boolean;
};

export const getMarqueeLayout = ({
  itemCount,
  isReducedMotion,
  isDecorative,
}: TMarqueeLayoutInput): TMarqueeLayout => {
  if (!shouldAnimateMarquee(itemCount)) return 'wrapped';
  if (!isReducedMotion) return 'animated';
  return isDecorative ? 'clipped' : 'wrapped';
};
