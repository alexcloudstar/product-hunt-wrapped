'use server';

import { getRarityYears } from '@/lib/persona-rarity';
import { MAX_LAUNCH_PAGES } from '@/lib/ph-query';
import type { TGetUserDataResult } from '@/lib/ph-response';
import type { TThumbnailFetch } from '@/lib/ph-thumbnails';
import { getLeaderboardPositions, getPersonaRarity } from '@/lib/server/leaderboard-data';
import { endSessionIfUnauthenticated } from '@/lib/server/viewer';
import { collectReportedWrapData, fetchThumbnails } from '@/lib/server/wrap-fetch';
import { readLeaderboardOptOut, saveWrap, UNSAVED_WRAP } from '@/lib/server/wrap-snapshot-store';
import { getSessionToken } from '@/lib/session';
import { WRAP_YEAR } from '@/lib/year';

export type {
  TGetUserDataResult,
  TGetUserDataError,
  TWrapAccount,
  TWrapData,
  TWrapProfile,
} from '@/lib/ph-response';
export type { TLaunch } from '@/lib/year-stats';

const SKIPPED_THUMBNAIL_FETCH: TThumbnailFetch = { thumbnails: {}, isFetchOk: false };

export const getUserData = async (): Promise<TGetUserDataResult> => {
  const token = await getSessionToken();

  if (token === null) {
    return { ok: false, error: 'unauthenticated' };
  }

  const { result, reportedLaunchCount } = await collectReportedWrapData(token);

  if (!result.ok) {
    await endSessionIfUnauthenticated(result.error);
    return result;
  }

  const { profile, launches, isTruncated } = result.data;

  const hasOptedOut = await readLeaderboardOptOut(profile.username);
  const thumbnailFetch =
    hasOptedOut === true ? SKIPPED_THUMBNAIL_FETCH : await fetchThumbnails(token, launches);
  const { account, rankedRows } =
    hasOptedOut === null
      ? UNSAVED_WRAP
      : await saveWrap(result.data, thumbnailFetch, hasOptedOut, reportedLaunchCount);
  const [leaderboardPositions, personaRarity] = await Promise.all([
    getLeaderboardPositions(rankedRows),
    getPersonaRarity(getRarityYears(launches, WRAP_YEAR)),
  ]);

  if (isTruncated) {
    console.error('Wrap launches truncated at page cap', profile.username, MAX_LAUNCH_PAGES);
  }

  return {
    ok: true,
    data: result.data,
    account: {
      ...account,
      thumbnails: thumbnailFetch.thumbnails,
      leaderboardPositions,
      personaRarity,
    },
  };
};
