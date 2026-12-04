import { count, desc, eq } from 'drizzle-orm';

import Roadmap from '@/components/roadmap/Roadmap';
import { db } from '@/db';
import { suggestions, upvotes } from '@/db/schema';
import { ROADMAP_PATH } from '@/lib/roadmap';
import { ROADMAP_PAGE_DESCRIPTION, ROADMAP_PAGE_TITLE } from '@/lib/copy/roadmap-copy';
import { getPageMetadata } from '@/lib/site-metadata';

export const revalidate = 300;

export const metadata = getPageMetadata({
  title: ROADMAP_PAGE_TITLE,
  description: ROADMAP_PAGE_DESCRIPTION,
  url: ROADMAP_PATH,
});

const RoadmapPage = async () => {
  const ideas = await db
    .select({
      id: suggestions.id,
      title: suggestions.title,
      code: suggestions.code,
      status: suggestions.status,
      voteCount: count(upvotes.id),
    })
    .from(suggestions)
    .leftJoin(upvotes, eq(upvotes.suggestionId, suggestions.id))
    .groupBy(suggestions.id)
    .orderBy(desc(suggestions.createdAt));

  return <Roadmap ideas={ideas} />;
};

export default RoadmapPage;
