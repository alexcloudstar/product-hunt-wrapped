import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import {
  getLeaderboardPool,
  getLeaderboardYears,
} from '@/app/actions/leaderboard-data';
import Leaderboard from '@/components/Leaderboard';
import {
  countPersonas,
  filterByPersona,
  includeYear,
  LEADERBOARD_VIEW_LIMIT,
  parseLeaderboardSort,
  parseLeaderboardYear,
  parsePersonaFilter,
  rankMakers,
  toLeaderboardEntries,
} from '@/lib/leaderboard';
import { WRAP_YEAR } from '@/lib/year';

type TLeaderboardPageProps = {
  params: Promise<{ year: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

const getTitle = (year: number): string => `PH Wrapped Leaderboard ${year}`;
const getDescription = (year: number): string =>
  `The top Product Hunt makers who launched in ${year}, ranked by votes, best day and launches.`;

export async function generateMetadata({
  params,
}: TLeaderboardPageProps): Promise<Metadata> {
  const { year: rawYear } = await params;
  const year = parseLeaderboardYear(rawYear, WRAP_YEAR);
  if (year === null) return {};

  const title = getTitle(year);
  const description = getDescription(year);
  return {
    title,
    description,
    openGraph: { title, description, type: 'website' },
  };
}

const LeaderboardPage = async ({
  params,
  searchParams,
}: TLeaderboardPageProps) => {
  const { year: rawYear } = await params;
  const year = parseLeaderboardYear(rawYear, WRAP_YEAR);
  if (year === null) notFound();

  const query = await searchParams;
  const filter = {
    sort: parseLeaderboardSort(query.sort),
    persona: parsePersonaFilter(query.persona),
  };
  const [pool, years] = await Promise.all([
    getLeaderboardPool(year),
    getLeaderboardYears(),
  ]);
  const entries = toLeaderboardEntries(pool);
  const matches = filterByPersona(rankMakers(entries, filter.sort), filter.persona);

  return (
    <Leaderboard
      year={year}
      years={includeYear(years, year)}
      filter={filter}
      total={entries.length}
      personaCounts={countPersonas(entries)}
      rows={matches.slice(0, LEADERBOARD_VIEW_LIMIT)}
      matchCount={matches.length}
    />
  );
};

export default LeaderboardPage;
