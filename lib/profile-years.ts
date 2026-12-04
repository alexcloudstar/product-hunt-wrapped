import { getLaunchYear, getYearStats, type TLaunch } from './year-stats';

export function getProfileYears(launches: TLaunch[], currentYear: number): number[] {
  const years = new Set<number>(launches.map(getLaunchYear).filter(year => year <= currentYear));
  years.add(currentYear);
  return [...years].sort((a, b) => b - a);
}

export function getBestLaunchIds(launches: TLaunch[], years: number[]): string[] {
  return years.flatMap(year => {
    const bestLaunch = getYearStats(launches, year).bestLaunch;
    return bestLaunch === null ? [] : [bestLaunch.id];
  });
}
