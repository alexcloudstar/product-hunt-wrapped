export const LAUNCH_GOAL_MIN = 0;
export const LAUNCH_GOAL_MAX = 99;

export type LaunchGoals = Record<number, number>;

type SavedGoal = { year: number; launchGoal: number | null };

export function toLaunchGoals(snapshots: SavedGoal[]): LaunchGoals {
  return Object.fromEntries(
    snapshots.flatMap(({ year, launchGoal }) =>
      launchGoal === null ? [] : [[year, launchGoal] as const],
    ),
  );
}
