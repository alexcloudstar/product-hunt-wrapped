import type { TCollectWrapResult, TPhPageResult, TWrapProfile } from './ph-response';
import type { TLaunch } from './year-stats';

function isUsableCursor(cursor: unknown): cursor is string {
  return typeof cursor === 'string' && cursor !== '';
}

export async function collectWrapData(
  fetchPage: (after: string | null) => Promise<TPhPageResult>,
  maxPages: number,
): Promise<TCollectWrapResult> {
  const launches: TLaunch[] = [];
  let profile: TWrapProfile | null = null;
  let cursor: string | null = null;
  let hasNextPage = true;
  let pagesRead = 0;

  while (hasNextPage && pagesRead < maxPages) {
    const result = await fetchPage(cursor);
    if (!result.ok) {
      return result;
    }
    const { user } = result.page.data.viewer;
    const { pageInfo, nodes } = user.madePosts;

    profile ??= {
      username: user.username,
      name: user.name,
      headline: user.headline ?? null,
      profileImage: user.profileImage,
      createdAt: user.createdAt,
      votedCount: user.votedPosts.totalCount,
      huntedCount: user.submittedPosts.totalCount,
    };
    launches.push(...nodes);
    pagesRead += 1;
    hasNextPage = pageInfo.hasNextPage;
    cursor = pageInfo.endCursor;

    if (hasNextPage && !isUsableCursor(cursor)) {
      return { ok: false, error: 'ph_error' };
    }
  }

  if (profile === null) {
    return { ok: false, error: 'ph_error' };
  }

  return { ok: true, data: { profile, launches, isTruncated: hasNextPage } };
}
