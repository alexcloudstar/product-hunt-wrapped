import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getLeaderboardView, getLeaderboardYears } from '@/lib/server/leaderboard-data';
import Leaderboard from '@/components/Leaderboard';
import {
  includeYear,
  parseLeaderboardSort,
  parseLeaderboardYear,
  parsePersonaFilter,
} from '@/lib/leaderboard';
import { getLeaderboardYearPath } from '@/lib/leaderboard-links';
import { getPageMetadata } from '@/lib/site-metadata';
import { WRAP_YEAR } from '@/lib/year';

type TLeaderboardPageProps = {
  params: Promise<{ year: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

const getTitle = (year: number): string => `Leaderboard ${year}`;
const getDescription = (year: number): string =>
  `The top Product Hunt makers who launched in ${year}, ranked by votes, best day and launches.`;

export async function generateMetadata({ params }: TLeaderboardPageProps): Promise<Metadata> {
  const { year: rawYear } = await params;
  const year = parseLeaderboardYear(rawYear, WRAP_YEAR);
  if (year === null) return {};

  return getPageMetadata({
    title: getTitle(year),
    description: getDescription(year),
    url: getLeaderboardYearPath(year),
  });
}

const LeaderboardPage = async ({ params, searchParams }: TLeaderboardPageProps) => {
  const { year: rawYear } = await params;
  const year = parseLeaderboardYear(rawYear, WRAP_YEAR);
  if (year === null) notFound();

  const query = await searchParams;
  const filter = {
    sort: parseLeaderboardSort(query.sort),
    persona: parsePersonaFilter(query.persona),
  };
  const [view, years] = await Promise.all([
    getLeaderboardView(year, filter.sort, filter.persona),
    getLeaderboardYears(),
  ]);

  return (
    <Leaderboard
      year={year}
      years={includeYear(years, year)}
      filter={filter}
      total={view.total}
      personaCounts={view.personaCounts}
      rows={view.rows}
      matchCount={view.matchCount}
    />
  );
};

export default LeaderboardPage;
