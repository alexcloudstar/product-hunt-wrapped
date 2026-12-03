import { redirect } from 'next/navigation';

import { getLeaderboardYearPath } from '@/lib/leaderboard-links';
import { WRAP_YEAR } from '@/lib/year';

const LeaderboardIndexPage = () => {
  redirect(getLeaderboardYearPath(WRAP_YEAR));
};

export default LeaderboardIndexPage;
