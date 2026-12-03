import { db } from '@/db';
import { suggestions } from '@/db/schema';

import { desc } from 'drizzle-orm';
import { ROADMAP_PATH } from '@/lib/roadmap';
import { getPageMetadata } from '@/lib/site-metadata';
import Roadmap from './Roadmap';

export const metadata = getPageMetadata({
  title: 'Roadmap',
  description: 'Suggest and upvote what PH Wrapped builds next.',
  url: ROADMAP_PATH,
});

export default async function RoadmapPage() {
  const features = await db.query.suggestions.findMany({
    with: {
      upvotes: {
        columns: {
          id: true,
        },
      },
    },
    orderBy: [desc(suggestions.createdAt)],
  });

  return <Roadmap initialFeatures={features} />;
}
