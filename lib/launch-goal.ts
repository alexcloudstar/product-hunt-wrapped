export const LAUNCH_GOAL_MIN = 0;
export const LAUNCH_GOAL_MAX = 99;

export type TLaunchGoals = Record<number, number>;

type TSavedGoal = { year: number; launchGoal: number | null };

export function toLaunchGoals(snapshots: TSavedGoal[]): TLaunchGoals {
  return Object.fromEntries(
    snapshots.flatMap(({ year, launchGoal }) =>
      launchGoal === null ? [] : [[year, launchGoal] as const],
    ),
  );
}
