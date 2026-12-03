import { count, desc, eq } from 'drizzle-orm';

import { db } from '@/db';
import { suggestions, upvotes } from '@/db/schema';
import { ROADMAP_PATH } from '@/lib/roadmap';
import { getPageMetadata } from '@/lib/site-metadata';
import Roadmap from './Roadmap';

export const metadata = getPageMetadata({
  title: 'Roadmap',
  description: 'Suggest and upvote what PH Wrapped builds next.',
  url: ROADMAP_PATH,
});

export default async function RoadmapPage() {
  const features = await db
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

  return <Roadmap initialFeatures={features} />;
}
