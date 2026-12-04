import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';

import { parseLeaderboardYear } from '@/lib/leaderboard';
import { WRAP_YEAR } from '@/lib/year';

type TLeaderboardYearLayoutProps = {
  children: ReactNode;
  params: Promise<{ year: string }>;
};

const LeaderboardYearLayout = async ({ children, params }: TLeaderboardYearLayoutProps) => {
  const { year } = await params;
  if (parseLeaderboardYear(year, WRAP_YEAR) === null) notFound();
  return children;
};

export default LeaderboardYearLayout;
