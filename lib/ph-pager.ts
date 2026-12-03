import type { CollectWrapResult, PhPageResult, WrapProfile } from './ph-response';
import type { Launch } from './year-stats';

function isUsableCursor(cursor: unknown): cursor is string {
  return typeof cursor === 'string' && cursor !== '';
}

export async function collectWrapData(
  fetchPage: (after: string | null) => Promise<PhPageResult>,
  maxPages: number,
): Promise<CollectWrapResult> {
  const launches: Launch[] = [];
  let profile: WrapProfile | null = null;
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
