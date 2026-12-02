'use server';

import { revalidatePath } from 'next/cache';

import { db, makers_table } from '@/db';
import { classifyPhResponse } from '@/lib/ph-response';
import type { GetUserDataResult } from '@/lib/ph-response';
import { deleteSession, getSessionToken } from '@/lib/session';

export type { GetUserDataResult, GetUserDataError } from '@/lib/ph-response';

export type TUserData = {
  data: {
    viewer: {
      user: {
        name: string;
        profileImage: string;
        twitterUsername: string;
        url: string;
        username: string;
        websiteUrl: string;
        madePosts: {
          totalCount: number;
          nodes: Array<{
            commentsCount: number;
            createdAt: string;
            dailyRank: number | null;
            description: string;
            featuredAt: string | null;
            id: string;
            isCollected: boolean;
            isVoted: boolean;
            monthlyRank: number | null;
            name: string;
            reviewsCount: number;
            reviewsRating: number;
            scheduledAt: string;
            slug: string;
            tagline: string;
            url: string;
            userId: string;
            votesCount: number;
            website: string;
            weeklyRank: number | null;
            yearlyRank: number | null;
            makers: Array<{
              coverImage: string;
              createdAt: string;
              headline: string;
              id: string;
              isFollowing: boolean;
              isMaker: boolean;
              isViewer: boolean;
              name: string;
              profileImage: string;
              twitterUsername: string;
              url: string;
              username: string;
              websiteUrl: string;
              madePosts: {
                totalCount: number;
                nodes: Array<{
                  commentsCount: number;
                  createdAt: string;
                  dailyRank: number | null;
                  description: string;
                  featuredAt: string | null;
                  id: string;
                  isCollected: boolean;
                  isVoted: boolean;
                  monthlyRank: number | null;
                  name: string;
                  reviewsCount: number;
                  reviewsRating: number;
                  scheduledAt: string;
                  slug: string;
                  tagline: string;
                  url: string;
                  userId: string;
                  votesCount: number;
                  website: string;
                  weeklyRank: number | null;
                  yearlyRank: number | null;
                }>;
              };
            }>;
          }>;
        };
        submittedPosts: {
          totalCount: number;
        };
        isMaker: boolean;
        createdAt: string;
        votedPosts: {
          totalCount: number;
        };
      };
    };
    topics: {
      totalCount: number;
    };
  };
};

const PH_GRAPHQL_URL = 'https://api.producthunt.com/v2/api/graphql';

const recordMaker = async (username: string): Promise<void> => {
  try {
    const inserted = await db
      .insert(makers_table)
      .values({ username })
      .onConflictDoNothing()
      .returning({ id: makers_table.id });

    if (inserted.length > 0) {
      revalidatePath('/');
    }
  } catch (error) {
    console.error('Failed to record maker', error);
  }
};

export const getUserData = async (): Promise<GetUserDataResult> => {
  const token = await getSessionToken();

  if (token === null) {
    return { ok: false, error: 'unauthenticated' };
  }

  const query = `query User {
    viewer {
        user {
            name
            profileImage
            twitterUsername
            url
            username
            websiteUrl
            madePosts {
                totalCount
                nodes {
                    commentsCount
                    createdAt
                    dailyRank
                    description
                    featuredAt
                    id
                    isCollected
                    isVoted
                    monthlyRank
                    name
                    reviewsCount
                    reviewsRating
                    scheduledAt
                    slug
                    tagline
                    url
                    userId
                    votesCount
                    website
                    weeklyRank
                    yearlyRank
                    makers {
                        coverImage
                        createdAt
                        headline
                        id
                        isFollowing
                        isMaker
                        isViewer
                        name
                        profileImage
                        twitterUsername
                        url
                        username
                        websiteUrl
                        madePosts {
                            totalCount
                            nodes {
                                commentsCount
                                createdAt
                                dailyRank
                                description
                                featuredAt
                                id
                                isCollected
                                isVoted
                                monthlyRank
                                name
                                reviewsCount
                                reviewsRating
                                scheduledAt
                                slug
                                tagline
                                url
                                userId
                                votesCount
                                website
                                weeklyRank
                                yearlyRank
                            }
                        }
                    }
                }
            }
            submittedPosts {
                totalCount
            }
            isMaker
            createdAt
            votedPosts {
                totalCount
            }
        }
    }
}
`;

  let response: Response;
  try {
    response = await fetch(PH_GRAPHQL_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ query }),
    });
  } catch (error) {
    console.error('Product Hunt request failed', error);
    return { ok: false, error: 'ph_error' };
  }

  let body: unknown;
  if (response.ok) {
    try {
      body = await response.json();
    } catch (error) {
      console.error('Product Hunt response was not valid JSON', response.status, error);
      return { ok: false, error: 'ph_error' };
    }
  }

  const result = classifyPhResponse(response.status, body);

  if (!result.ok) {
    if (result.error === 'unauthenticated') {
      await deleteSession();
    }
    return result;
  }

  await recordMaker(result.data.data.viewer.user.username);

  return result;
};
