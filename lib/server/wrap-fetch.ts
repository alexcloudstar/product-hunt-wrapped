import 'server-only';

import { postPhGraphql } from '@/lib/ph-client';
import { collectWrapData } from '@/lib/ph-pager';
import { LAUNCH_PAGE_SIZE, MAX_LAUNCH_PAGES, WRAP_QUERY } from '@/lib/ph-query';
import { classifyPhResponse, type TCollectWrapResult, type TPhPageResult } from '@/lib/ph-response';
import {
  buildThumbnailsQuery,
  buildThumbnailsVariables,
  classifyThumbnailResponse,
  readThumbnailUrls,
  type TThumbnailFetch,
} from '@/lib/ph-thumbnails';
import { getBestLaunchIds, getProfileYears } from '@/lib/profile-years';
import { readReportedLaunchCount } from '@/lib/stale-snapshots';
import { WRAP_YEAR } from '@/lib/year';
import type { TLaunch } from '@/lib/year-stats';

type TReportedWrapData = {
  result: TCollectWrapResult;
  reportedLaunchCount: number | null;
};

export const fetchThumbnails = async (
  token: string,
  launches: TLaunch[],
): Promise<TThumbnailFetch> => {
  const launchIds = getBestLaunchIds(launches, getProfileYears(launches, WRAP_YEAR));

  if (launchIds.length === 0) {
    return { thumbnails: {}, isFetchOk: true };
  }

  const failedFetch = { thumbnails: readThumbnailUrls(launchIds, undefined), isFetchOk: false };

  try {
    const response = await postPhGraphql(token, {
      query: buildThumbnailsQuery(launchIds),
      variables: buildThumbnailsVariables(launchIds),
    });

    if (!response.ok) {
      console.error('Failed to fetch launch thumbnails', response.error);
      return failedFetch;
    }

    const thumbnailFetch = classifyThumbnailResponse(launchIds, response.status, response.body);
    if (!thumbnailFetch.isFetchOk) {
      console.error('Launch thumbnails response was not usable', response.status);
    }
    return thumbnailFetch;
  } catch (error) {
    console.error('Failed to fetch launch thumbnails', error);
    return failedFetch;
  }
};

const fetchWrapPage = async (token: string, after: string | null): Promise<TPhPageResult> => {
  const response = await postPhGraphql(token, {
    query: WRAP_QUERY,
    variables: { first: LAUNCH_PAGE_SIZE, after },
  });

  if (!response.ok) {
    return response;
  }

  return classifyPhResponse(response.status, response.body);
};

export const collectReportedWrapData = async (token: string): Promise<TReportedWrapData> => {
  let reportedLaunchCount: number | null = null;
  const result = await collectWrapData(async after => {
    const page = await fetchWrapPage(token, after);
    if (page.ok && after === null) {
      reportedLaunchCount = readReportedLaunchCount(page.page.data.viewer.user.madePosts);
    }
    return page;
  }, MAX_LAUNCH_PAGES);

  return { result, reportedLaunchCount };
};
