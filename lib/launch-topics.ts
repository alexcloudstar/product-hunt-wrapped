import type { TLaunch } from './year-stats';

type TTopTopic = { name: string; launchCount: number; totalLaunches: number };

export type TNicheCopy = { lead: string; topic: string; sub: string };

export const LAUNCH_TOPIC_LIMIT = 3;

const NICHE_LEAD = 'You build in';
const SINGLE_LAUNCH = 1;

const readTopicNames = (launch: TLaunch): string[] => {
  const names = (launch.topics?.nodes ?? [])
    .map(topic => topic.name.trim())
    .filter(name => name !== '');
  return [...new Set(names)];
};

export function getTopTopic(launches: TLaunch[]): TTopTopic | null {
  const counts = new Map<string, number>();
  launches.flatMap(readTopicNames).forEach(name => {
    counts.set(name, (counts.get(name) ?? 0) + 1);
  });

  const top = [...counts].reduce<[string, number] | null>(
    (best, entry) => (best === null || entry[1] > best[1] ? entry : best),
    null,
  );
  if (top === null) return null;

  const [name, launchCount] = top;
  return { name, launchCount, totalLaunches: launches.length };
}

export function getNicheCopy(topic: TTopTopic, year: number): TNicheCopy {
  const sub =
    topic.totalLaunches === SINGLE_LAUNCH
      ? `Your ${year} launch`
      : `${topic.launchCount} of your ${topic.totalLaunches} launches in ${year}`;
  return { lead: NICHE_LEAD, topic: topic.name, sub };
}
