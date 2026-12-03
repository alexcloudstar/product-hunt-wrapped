import { ChevronLeft, ChevronRight } from 'lucide-react';

import {
  STORY_NAV_LABELS,
  isFirstSlide,
  isLastSlide,
} from '@/lib/story-a11y';
import { SHOW_ON_FOCUS_CLASS, getButtonClass } from '@/lib/ui-styles';
import { cn } from '@/lib/utils';

type TStoryNavButtonsProps = {
  step: number;
  lastStep: number;
  onPrev: () => void;
  onNext: () => void;
};

const ICON_SIZE = 16;

const StoryNavButtons = ({
  step,
  lastStep,
  onPrev,
  onNext,
}: TStoryNavButtonsProps) => (
  <div className='absolute inset-x-6 bottom-6 z-50'>
    <div
      role='group'
      aria-label={STORY_NAV_LABELS.group}
      className={cn(SHOW_ON_FOCUS_CLASS, 'flex justify-between gap-3')}
    >
      <button
        type='button'
        onClick={onPrev}
        aria-disabled={isFirstSlide(step)}
        className={getButtonClass('secondary')}
      >
        <ChevronLeft size={ICON_SIZE} aria-hidden='true' />
        {STORY_NAV_LABELS.previous}
      </button>
      <button
        type='button'
        onClick={onNext}
        aria-disabled={isLastSlide(step, lastStep)}
        className={getButtonClass('secondary')}
      >
        {STORY_NAV_LABELS.next}
        <ChevronRight size={ICON_SIZE} aria-hidden='true' />
      </button>
    </div>
  </div>
);

export default StoryNavButtons;
