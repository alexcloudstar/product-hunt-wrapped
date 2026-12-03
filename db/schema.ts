import { relations, sql } from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';

import { LAUNCH_GOAL_MAX, LAUNCH_GOAL_MIN } from '../lib/launch-goal';

export const makers_table = pgTable('makers', {
  id: uuid('id').defaultRandom().primaryKey(),
  username: varchar('username', { length: 255 }).notNull().unique(),
  created_at: timestamp('created_at', { withTimezone: true }).defaultNow(),
  leaderboard_opt_out: boolean('leaderboard_opt_out').default(false).notNull(),
  public_consent_at: timestamp('public_consent_at', { withTimezone: true }),
});

export const wrap_snapshots = pgTable(
  'wrap_snapshots',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    username: varchar('username', { length: 255 }).notNull(),
    year: integer('year').notNull(),
    name: text('name'),
    headline: text('headline'),
    avatarUrl: text('avatar_url'),
    bestLaunchThumbnailUrl: text('best_launch_thumbnail_url'),
    revealedAt: timestamp('revealed_at', { withTimezone: true }),
    launches: integer('launches').notNull(),
    votesReceived: integer('votes_received').notNull(),
    comments: integer('comments').notNull(),
    numberOneCount: integer('number_one_count').notNull(),
    bestDailyRank: integer('best_daily_rank'),
    bestYearlyRank: integer('best_yearly_rank'),
    launchGoal: integer('launch_goal'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('wrap_snapshots_username_year_idx').on(table.username, table.year),
    check(
      'wrap_snapshots_launch_goal_range',
      sql`${table.launchGoal} BETWEEN ${sql.raw(String(LAUNCH_GOAL_MIN))} AND ${sql.raw(String(LAUNCH_GOAL_MAX))}`,
    ),
  ],
);

export const suggestions = pgTable(
  'suggestions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    title: varchar('title', { length: 255 }).notNull(),
    code: varchar('code', { length: 50 }).notNull().unique(),
    status: varchar('status', { length: 50 }).default('RESEARCH').notNull(),
    authorHash: varchar('author_hash', { length: 64 }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('suggestions_author_hash_created_at_idx').on(table.authorHash, table.createdAt),
  ],
);

export const upvotes = pgTable(
  'upvotes',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    suggestionId: uuid('suggestion_id')
      .references(() => suggestions.id, { onDelete: 'cascade' })
      .notNull(),
    voterHash: varchar('voter_hash', { length: 64 }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('upvotes_suggestion_id_voter_hash_idx').on(table.suggestionId, table.voterHash),
    index('upvotes_voter_hash_created_at_idx').on(table.voterHash, table.createdAt),
  ],
);

export const suggestionsRelations = relations(suggestions, ({ many }) => ({
  upvotes: many(upvotes),
}));

export const upvotesRelations = relations(upvotes, ({ one }) => ({
  suggestion: one(suggestions, {
    fields: [upvotes.suggestionId],
    references: [suggestions.id],
  }),
}));
