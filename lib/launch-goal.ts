import { AUTH_MESSAGES } from './auth-messages';
import type { GetUserDataError } from './ph-response';

export const LAUNCH_GOAL_MIN = 0;
export const LAUNCH_GOAL_MAX = 99;

const GOAL_INPUT_PATTERN = /^\d{1,2}$/;
const SINGLE_LAUNCH = 1;

export type LaunchGoals = Record<number, number>;

export type SaveLaunchGoalError =
  | GetUserDataError
  | 'invalid_goal'
  | 'no_snapshot'
  | 'stats_removed'
  | 'db_error'
  | 'thrown';

export type GoalWriteOutcome = 'saved' | 'no_snapshot' | 'stats_removed';

export type LaunchGoalFailure = {
  message: string;
  needsSignIn: boolean;
};

type GoalWriteInput = {
  isOptedOut: boolean;
  updatedCount: number;
};

type GoalFormInput = {
  year: number;
  currentYear: number;
  isStatsRemoved: boolean;
  launchCount: number;
};

type SavedGoal = { year: number; launchGoal: number | null };

export const LAUNCH_GOAL_MESSAGES = {
  save: 'Save',
  saving: 'Saving',
  edit: 'Edit',
  saved: 'Saved. See you next December.',
  invalid: `Pick a whole number from ${LAUNCH_GOAL_MIN} to ${LAUNCH_GOAL_MAX}.`,
  noSnapshot: "Couldn't save your goal. Your stats for this year aren't saved yet.",
  statsRemoved: "Couldn't save your goal because you removed your stats.",
  failed: "Couldn't save your goal. Try again.",
  signInAgain: 'Your session expired. Sign in again to save your goal.',
};

export function parseLaunchGoal(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    return null;
  }
  return value >= LAUNCH_GOAL_MIN && value <= LAUNCH_GOAL_MAX ? value : null;
}

export function parseLaunchGoalInput(text: string): number | null {
  const trimmed = text.trim();
  return GOAL_INPUT_PATTERN.test(trimmed) ? parseLaunchGoal(Number(trimmed)) : null;
}

export function getLaunchGoalYear(wrapYear: number): number {
  return wrapYear + 1;
}

export function getLaunchGoalPrompt(goalYear: number): string {
  return `How many launches in ${goalYear}?`;
}

export function getSavedGoalLabel(goalYear: number, goal: number): string {
  const unit = goal === SINGLE_LAUNCH ? 'launch' : 'launches';
  return `Your ${goalYear} goal: ${goal} ${unit}`;
}

export function canSetLaunchGoal({
  year,
  currentYear,
  isStatsRemoved,
  launchCount,
}: GoalFormInput): boolean {
  return year === currentYear && !isStatsRemoved && launchCount > 0;
}

export function classifyGoalWrite({ isOptedOut, updatedCount }: GoalWriteInput): GoalWriteOutcome {
  if (updatedCount > 0) {
    return 'saved';
  }
  return isOptedOut ? 'stats_removed' : 'no_snapshot';
}

export function toLaunchGoals(snapshots: SavedGoal[]): LaunchGoals {
  return Object.fromEntries(
    snapshots.flatMap(({ year, launchGoal }) =>
      launchGoal === null ? [] : [[year, launchGoal] as const],
    ),
  );
}

export function withLaunchGoal(goals: LaunchGoals, year: number, goal: number): LaunchGoals {
  return { ...goals, [year]: goal };
}

export function getLaunchGoalFailure(error: SaveLaunchGoalError): LaunchGoalFailure {
  switch (error) {
    case 'unauthenticated':
      return { message: LAUNCH_GOAL_MESSAGES.signInAgain, needsSignIn: true };
    case 'rate_limited':
      return { message: AUTH_MESSAGES.rate_limited, needsSignIn: false };
    case 'invalid_goal':
      return { message: LAUNCH_GOAL_MESSAGES.invalid, needsSignIn: false };
    case 'no_snapshot':
      return { message: LAUNCH_GOAL_MESSAGES.noSnapshot, needsSignIn: false };
    case 'stats_removed':
      return { message: LAUNCH_GOAL_MESSAGES.statsRemoved, needsSignIn: false };
    case 'ph_error':
    case 'db_error':
    case 'thrown':
      return { message: LAUNCH_GOAL_MESSAGES.failed, needsSignIn: false };
  }
}
