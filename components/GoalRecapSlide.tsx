import { Sprout, Target, Trophy, type LucideIcon } from 'lucide-react';

import {
  getGoalRecap,
  getPreviousYearGoal,
  type GoalRecapVariant,
} from '@/lib/goal-recap';
import type { LaunchGoals } from '@/lib/launch-goal';
import {
  PAGE_MUTED_TEXT_CLASS,
  SLIDE_GAP_CLASS,
  SLIDE_KICKER_CLASS,
  SLIDE_SPACER_CLASS,
  SLIDE_TITLE_CLASS,
} from '@/lib/story-styles';
import { PERSONA_ICON_SIZE_CLASS, getPersonaIconTileClass } from '@/lib/ui-block-styles';
import { cn } from '@/lib/utils';

const RECAP_ICONS: Record<GoalRecapVariant, LucideIcon> = {
  beat: Trophy,
  hit: Target,
  missed: Sprout,
};

type TGoalRecapSlideProps = {
  goals: LaunchGoals;
  year: number;
  launchCount: number;
};

const GoalRecapSlide = ({ goals, year, launchCount }: TGoalRecapSlideProps) => {
  const recap = getGoalRecap({
    goal: getPreviousYearGoal(goals, year),
    actual: launchCount,
    year,
  });

  if (recap === null) {
    return null;
  }

  const Icon = RECAP_ICONS[recap.variant];

  return (
    <div className='text-center'>
      <div className={cn(SLIDE_SPACER_CLASS, 'flex justify-center')}>
        <span className={getPersonaIconTileClass('lg')}>
          <Icon className={PERSONA_ICON_SIZE_CLASS.lg} aria-hidden='true' />
        </span>
      </div>
      <div className={cn(SLIDE_KICKER_CLASS, SLIDE_GAP_CLASS, PAGE_MUTED_TEXT_CLASS)}>
        {recap.label}
      </div>
      <h2 className={cn(SLIDE_TITLE_CLASS, 'text-[clamp(2rem,10vw,3.5rem)]')}>
        {recap.headline}
      </h2>
      <p className={cn('font-bold text-sm mt-[clamp(0.75rem,3dvh,1.25rem)]', PAGE_MUTED_TEXT_CLASS)}>
        {recap.message}
      </p>
    </div>
  );
};

export default GoalRecapSlide;
