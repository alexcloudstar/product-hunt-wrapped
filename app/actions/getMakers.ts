'use server';

import { desc } from 'drizzle-orm';
import { db, makers_table } from '@/db';
import { MARQUEE_MAKER_LIMIT } from '@/lib/marquee';

export const getMakers = async () => {
  const makers = await db
    .select({ username: makers_table.username })
    .from(makers_table)
    .orderBy(desc(makers_table.created_at))
    .limit(MARQUEE_MAKER_LIMIT);

  return makers;
};
