import { DEFAULT_LEADERBOARD_SORT, buildLeaderboardHref } from './leaderboard-links';

type TFinalCardNav = {
  profileLabel: string;
  leaderboardLabel: string;
  leaderboardHref: string;
};

const PROFILE_LABEL = 'My profile';
const LEADERBOARD_LABEL_SUFFIX = 'leaderboard';

export function getFinalCardNav(year: number): TFinalCardNav {
  return {
    profileLabel: PROFILE_LABEL,
    leaderboardLabel: `${year} ${LEADERBOARD_LABEL_SUFFIX}`,
    leaderboardHref: buildLeaderboardHref(year, {
      sort: DEFAULT_LEADERBOARD_SORT,
      persona: null,
    }),
  };
}
