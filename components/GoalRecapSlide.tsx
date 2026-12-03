import { Sprout, Target, Trophy, type LucideIcon } from 'lucide-react';

import {
  getGoalRecap,
  getPreviousYearGoal,
  type GoalRecapVariant,
} from '@/lib/goal-recap';
import type { LaunchGoals } from '@/lib/launch-goal';

const RECAP_ICON_SIZE = 56;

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
      <Icon size={RECAP_ICON_SIZE} className='mx-auto mb-[clamp(1.25rem,5dvh,2.5rem)] text-ph' />
      <div className='text-ph font-black uppercase tracking-[0.4em] text-[10px] mb-[clamp(0.75rem,3dvh,1.25rem)]'>
        {recap.label}
      </div>
      <h2 className='text-[clamp(2rem,10vw,3.5rem)] font-black italic leading-tight text-balance'>
        {recap.headline}
      </h2>
      <p className='text-white/70 font-bold text-sm mt-[clamp(0.75rem,3dvh,1.25rem)]'>
        {recap.message}
      </p>
    </div>
  );
};

export default GoalRecapSlide;
