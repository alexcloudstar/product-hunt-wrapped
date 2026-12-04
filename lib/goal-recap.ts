import type { TLaunchGoals } from './launch-goal';

export type TGoalRecapVariant = 'beat' | 'hit' | 'missed';

type TGoalRecap = {
  variant: TGoalRecapVariant;
  label: string;
  headline: string;
  message: string;
};

type TGoalRecapInput = {
  goal: number | null;
  actual: number;
  year: number;
};

export const GOAL_RECAP_MESSAGES: Record<TGoalRecapVariant, string> = {
  beat: 'You beat your own goal. Aim higher this year.',
  hit: 'Right on target. Promise kept.',
  missed: 'Plans change. Every launch still counts.',
};

export function getPreviousYearGoal(goals: TLaunchGoals, year: number): number | null {
  return goals[year - 1] ?? null;
}

export function hasGoalRecap(goals: TLaunchGoals, year: number): boolean {
  return getPreviousYearGoal(goals, year) !== null;
}

function getVariant(goal: number, actual: number): TGoalRecapVariant {
  if (actual > goal) return 'beat';
  if (actual === goal) return 'hit';
  return 'missed';
}

export function getGoalRecap({ goal, actual, year }: TGoalRecapInput): TGoalRecap | null {
  if (goal === null) {
    return null;
  }
  const variant = getVariant(goal, actual);
  return {
    variant,
    label: `Your ${year} goal`,
    headline: `You said ${goal}. You did ${actual}.`,
    message: GOAL_RECAP_MESSAGES[variant],
  };
}
