import { LAUNCH_TOPIC_LIMIT } from './launch-topics';

export const LAUNCH_PAGE_SIZE = 20;
export const MAX_LAUNCH_PAGES = 25;

export const WRAP_QUERY = `query Wrap($first: Int!, $after: String) {
  viewer {
    user {
      username
      name
      headline
      profileImage
      createdAt
      votedPosts {
        totalCount
      }
      submittedPosts {
        totalCount
      }
      madePosts(first: $first, after: $after) {
        totalCount
        pageInfo {
          hasNextPage
          endCursor
        }
        nodes {
          id
          name
          tagline
          slug
          url
          featuredAt
          scheduledAt
          createdAt
          votesCount
          commentsCount
          dailyRank
          weeklyRank
          monthlyRank
          yearlyRank
          topics(first: ${LAUNCH_TOPIC_LIMIT}) {
            nodes {
              name
            }
          }
        }
      }
    }
  }
}`;

export const VIEWER_USERNAME_QUERY = `query ViewerUsername {
  viewer {
    user {
      username
    }
  }
}`;
