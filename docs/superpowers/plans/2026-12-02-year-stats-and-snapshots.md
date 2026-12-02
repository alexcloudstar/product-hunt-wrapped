# Year-correct stats and wrap snapshots Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every launch-based number in the wrap covers only `WRAP_YEAR` (2026), all launches are read across pages, and a public stats snapshot per maker per year is saved (on by default, removable).

**Architecture:** The server action pages through `madePosts` with a trimmed query and returns a normalized `WrapData` (profile + all launches). Pure functions in `lib/` compute any year's stats (Pacific-time year, one best-launch rule). The client story reads those stats. After a successful fetch the server upserts a `wrap_snapshots` row unless the maker opted out; a server action removes it.

**Tech Stack:** Next.js 16.5 App Router, React 19.3, TypeScript 6, Drizzle ORM 0.45 on Neon (`neon-http`), node:test via tsx, Bun as package manager.

**Spec:** `docs/superpowers/specs/2026-12-02-year-stats-and-snapshots-design.md`

## Global Constraints

- Branch `feat/year-stats`. Do not commit, push, branch or stash. The controller snapshots the working tree for review.
- Package manager is Bun: `bun run test`, `bunx tsc --noEmit`, `bun run lint`, `bun run build`. Never `npm`. Add no dependencies.
- Tests first: the maker's hook blocks source edits until a test file has changed. Tests use `node:test` and `node:assert/strict` in `lib/*.test.ts`. Never import `@/db` (it throws without `DATABASE_URL`) or `next/*` server modules into code under test.
- Files stay under 400 lines (hook). Split components if needed.
- Code style: no comments, no `any`, no `console.log` (`console.error` only for real errors), `cn()` from `@/lib/utils` for conditional classNames, no inline styles, named constants for every magic number or string, never swallow errors. No em dashes (U+2014) anywhere, including copy and tests.
- `WRAP_YEAR = 2026`. `PH_TIME_ZONE = 'America/Los_Angeles'`. `LAUNCH_PAGE_SIZE = 20`. `MAX_LAUNCH_PAGES = 25`.
- A launch's date is `featuredAt ?? scheduledAt ?? createdAt`, its year is that date's year in `PH_TIME_ZONE`.
- Best launch: lowest `dailyRank`; tie by higher `votesCount`; launches with null `dailyRank` after all ranked ones, ordered by higher `votesCount`.
- `bestDailyRank` / `bestYearlyRank` are each the minimum over the year's launches, nulls ignored, `null` when none.
- Products supported (`votedPosts.totalCount`) and products hunted (`submittedPosts.totalCount`) stay all-time and are labeled all-time. They are never stored in a snapshot.
- Snapshots never store the token, persona, supported or hunted counts. The client never sends stats to the server.
- Exact copy: sign-in trust line `Your ${WRAP_YEAR} launch stats are saved for the leaderboard. Remove them anytime.`; final card control `Remove my stats`, after success `Stats removed`; support slide label `Products supported (all time)`; hunter slide label `Products hunted (all time)`.

## Review Focus

1. A launch featured `2027-01-01T07:30:00Z` (Dec 31 23:30 Pacific) counts in 2026, not 2027. Test in Task 1.
2. Exactly 20 launches (`hasNextPage: false` on page 1) makes one request; 21 makes two and returns all 21. Test in Task 2.
3. PH answers page 2 with HTTP 200 and `errors[0].error = "rate_limit_reached"`: the result is `rate_limited`, no partial data. Test in Task 2.
4. Every launch in the year has `dailyRank: null`: `bestLaunch` is the one with most votes, `bestDailyRank` is `null`, nothing renders `#null`. Tests in Task 1, UI check in Task 4.
5. A maker who removed their stats wraps again: no snapshot row is written. Test in Task 5 (`shouldWriteSnapshot`).

---

### Task 1: Year logic (pure)

**Files:**
- Create: `lib/year.ts`, `lib/year-stats.ts`
- Test: `lib/year-stats.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `lib/year.ts`: `export const WRAP_YEAR = 2026`, `export const PH_TIME_ZONE = 'America/Los_Angeles'`.
  - `lib/year-stats.ts`:
    - `export type Launch = { id: string; name: string; tagline: string; slug: string; url: string; featuredAt: string | null; scheduledAt: string | null; createdAt: string; votesCount: number; commentsCount: number; dailyRank: number | null; weeklyRank: number | null; monthlyRank: number | null; yearlyRank: number | null }`
    - `export type YearStats = { year: number; launches: Launch[]; launchCount: number; upvotesReceived: number; comments: number; numberOneCount: number; bestDailyRank: number | null; bestYearlyRank: number | null; bestLaunch: Launch | null }`
    - `export function getLaunchYear(launch: Launch): number`
    - `export function compareLaunches(a: Launch, b: Launch): number` (negative when `a` is better)
    - `export function getYearStats(launches: Launch[], year: number): YearStats` (`launches` sorted with `compareLaunches`, `bestLaunch = launches[0] ?? null`)

- [ ] **Step 1: Write the failing tests** in `lib/year-stats.test.ts`, with a `makeLaunch(overrides: Partial<Launch>): Launch` fixture helper:
  - `getLaunchYear`: `featuredAt '2027-01-01T07:30:00Z'` returns 2026; `'2027-01-01T08:30:00Z'` returns 2027; `featuredAt: null, scheduledAt: '2026-05-01T07:01:00Z'` returns 2026; both null, `createdAt: '2025-03-03T12:00:00Z'` returns 2025.
  - `compareLaunches`: dailyRank 1 beats dailyRank 3; equal dailyRank, 500 votes beats 200; dailyRank 9 beats null; two nulls, more votes first.
  - `getYearStats`: launches in 2025, 2026, 2026 with votes 10/20/30, comments 1/2/3, dailyRank null/1/4, yearlyRank 50/null/7: for 2026 `launchCount 2`, `upvotesReceived 50`, `comments 5`, `numberOneCount 1`, `bestDailyRank 1`, `bestYearlyRank 7`, `bestLaunch.dailyRank === 1`, `launches[0].dailyRank === 1`.
  - Zero launches in the year: counts 0, `bestLaunch null`, both best ranks `null`, `launches` empty.
  - All ranks null in the year: `bestLaunch` is the max-votes launch, `bestDailyRank null`.
- [ ] **Step 2: Run** `bun run test`. Expected: the new file fails (module not found); others pass.
- [ ] **Step 3: Implement** `lib/year.ts` and `lib/year-stats.ts`. Year via `Intl.DateTimeFormat('en-US', { timeZone: PH_TIME_ZONE, year: 'numeric' })`. Name the null-rank ordering with a constant, not `999`.
- [ ] **Step 4: Run** `bun run test`. Expected: all pass. Also `bunx tsc --noEmit` clean.

### Task 2: Paged fetch and response classification (pure)

**Files:**
- Modify: `lib/ph-response.ts`, `lib/ph-response.test.ts`
- Create: `lib/ph-query.ts`, `lib/ph-pager.ts`
- Test: `lib/ph-pager.test.ts`

**Interfaces:**
- Consumes: `Launch` from `lib/year-stats.ts`.
- Produces:
  - `lib/ph-query.ts`: `export const LAUNCH_PAGE_SIZE = 20`, `export const MAX_LAUNCH_PAGES = 25`, `export const WRAP_QUERY: string` (GraphQL with `$first: Int!, $after: String`; `viewer { user { username name profileImage createdAt votedPosts { totalCount } submittedPosts { totalCount } madePosts(first: $first, after: $after) { totalCount pageInfo { hasNextPage endCursor } nodes { <exactly the Launch fields> } } } }`), `export const VIEWER_USERNAME_QUERY: string` (`viewer { user { username } }`).
  - `lib/ph-response.ts`:
    - `export type PhViewerPage = { data: { viewer: { user: { username: string; name: string; profileImage: string; createdAt: string; votedPosts: { totalCount: number }; submittedPosts: { totalCount: number }; madePosts: { totalCount: number; pageInfo: { hasNextPage: boolean; endCursor: string | null }; nodes: Launch[] } } } } }`
    - `export type WrapProfile = { username: string; name: string; profileImage: string; createdAt: string; votedCount: number; huntedCount: number }`
    - `export type WrapData = { profile: WrapProfile; launches: Launch[]; isTruncated: boolean }`
    - `GetUserDataError` unchanged. `GetUserDataResult = { ok: true; data: WrapData } | { ok: false; error: GetUserDataError }`.
    - `export type PhPageResult = { ok: true; page: PhViewerPage } | { ok: false; error: GetUserDataError }`
    - `classifyPhResponse(status: number, body: unknown): PhPageResult` (same status rules as today; a body whose `errors` contains an entry with `error === 'rate_limit_reached'` returns `rate_limited`; any other `errors` returns `ph_error`; missing `madePosts.pageInfo` returns `ph_error`).
    - `export function classifyViewerUsername(status: number, body: unknown): { ok: true; username: string } | { ok: false; error: GetUserDataError }` (same status and errors rules).
  - `lib/ph-pager.ts`: `export async function collectWrapData(fetchPage: (after: string | null) => Promise<PhPageResult>, maxPages: number): Promise<GetUserDataResult>`. Calls `fetchPage(null)`, then `fetchPage(endCursor)` while `hasNextPage` and pages read `< maxPages`. Any failed page returns that error. `isTruncated` is true when it stopped because of `maxPages` with `hasNextPage` still true. Profile comes from page 1.

- [ ] **Step 1: Update `lib/ph-response.test.ts`** to the new return shape (`page` instead of `data`) and add: 200 with `{"data":null,"errors":[{"error":"rate_limit_reached","details":{"reset_in":848}}]}` returns `rate_limited`; 200 with `errors: [{ message: 'Query has complexity of 1126, which exceeds max complexity of 1000' }]` returns `ph_error`; `classifyViewerUsername` ok, 401, and rate-limit cases.
- [ ] **Step 2: Write `lib/ph-pager.test.ts`** with a fake `fetchPage` that records cursors:
  - 1 page of 20, `hasNextPage false`: one call with `null`, 20 launches, `isTruncated false`.
  - 2 pages (20 + 1): calls `[null, 'c1']`, 21 launches, profile from page 1 (`votedCount`, `huntedCount` mapped from totals).
  - Page 2 returns `{ ok: false, error: 'rate_limited' }`: result is `{ ok: false, error: 'rate_limited' }`.
  - `maxPages 2` with 3 pages available: 2 calls, `isTruncated true`.
- [ ] **Step 3: Run** `bun run test`. Expected: the updated and new tests fail.
- [ ] **Step 4: Implement** `lib/ph-query.ts`, the `lib/ph-response.ts` changes and `lib/ph-pager.ts`. `lib/ph-response.ts` must stop importing from `@/app/actions/getUserData` (types now live in `lib/`).
- [ ] **Step 5: Run** `bun run test`. Expected: all pass. `bunx tsc --noEmit` will fail in `app/actions/getUserData.ts` and client code until Tasks 3 and 4; list those errors in the report, do not fix them here.

### Task 3: Server action uses the pager

**Files:**
- Modify: `app/actions/getUserData.ts`
- Test: `lib/ph-pager.test.ts` (one added case, to satisfy tests-first: `fetchPage` receives `null` first and the exact `endCursor` strings after)

**Interfaces:**
- Consumes: `WRAP_QUERY`, `LAUNCH_PAGE_SIZE`, `MAX_LAUNCH_PAGES`, `classifyPhResponse`, `collectWrapData`, `WrapData`, `GetUserDataResult`.
- Produces: `getUserData(): Promise<GetUserDataResult>` (now `data: WrapData`). Re-exports `GetUserDataResult`, `GetUserDataError`, `WrapData`, `WrapProfile`, `Launch` as types. `TUserData` is removed.

- [ ] **Step 1: Add the cursor test case** and run `bun run test`. Expected: it passes against the Task 2 pager. It exists so the tests-first hook allows editing the action.
- [ ] **Step 2: Rewrite `getUserData`**: read the session token (unauthenticated as today); `fetchPage(after)` POSTs `{ query: WRAP_QUERY, variables: { first: LAUNCH_PAGE_SIZE, after } }`, handles network and JSON errors as today, and returns `classifyPhResponse`. Run `collectWrapData(fetchPage, MAX_LAUNCH_PAGES)`. On `unauthenticated` call `deleteSession()`. On success call `recordMaker(profile.username)` (unchanged behavior) and, when `isTruncated`, `console.error` the username and page cap. The old inline query and `TUserData` type are deleted.
- [ ] **Step 3: Run** `bun run test` (pass). `bunx tsc --noEmit`: only client-side errors remain (Task 4). List them.

### Task 4: Story reads the year's stats

**Files:**
- Modify: `components/WrappedApp.tsx`, `components/ProductDetail.tsx`, `components/FinalCard.tsx`, `components/SupportedProducts.tsx`, `components/Landing.tsx`, `components/UserMarquee.tsx`, `lib/personas.ts`, any other component that imported `TUserData`
- Create (if needed for the 400-line cap): `components/WrapSlides.tsx`
- Test: `lib/personas.test.ts`

**Interfaces:**
- Consumes: `getUserData` result `WrapData`; `getYearStats`, `YearStats`, `Launch`, `WRAP_YEAR`.
- Produces: `lib/personas.ts`: `export type PersonaInput = { launches: number; upvotes: number; bestYearlyRank: number | null; hunted: number; supported: number }` and `selectPersona(input: PersonaInput | null)` with the same thresholds and order as today (`bestYearlyRank null` behaves like today's 9999 fallback).

- [ ] **Step 1: Write `lib/personas.test.ts`**: one case per rule in order (LEGEND: launches 4, upvotes 2001, bestYearlyRank 499; GLOBAL: bestYearlyRank 999; SERIAL: launches 5; BLITZSCALER: upvotes 1001; HUNTER: hunted 6, launches 1; PILLAR: supported 101; ARCHITECT: launches 1; NEWBIE: all zero and `null` input); `bestYearlyRank null` never returns LEGEND or GLOBAL.
- [ ] **Step 2: Run** `bun run test`, expect persona tests to fail. Implement the new `selectPersona` signature (named constants for every threshold). Run again, expect pass.
- [ ] **Step 3: Rewire the story.** `WrappedApp` stores `WrapData`, computes `stats = getYearStats(data.launches, WRAP_YEAR)` once with `useMemo`, and builds slides from it:
  - summary: `stats.launchCount`, label `The ${WRAP_YEAR} Summary`.
  - support: `profile.votedCount`, shown only when > 0, label `Products supported (all time)`.
  - product-0..2: `stats.launches.slice(0, 3)`.
  - hunter: `profile.huntedCount`, shown only when > 0, label `Products hunted (all time)`.
  - rank: shown when `stats.bestLaunch` has a non-null `dailyRank` or `yearlyRank`; shows that launch, hiding null ranks.
  - votes: `stats.upvotesReceived`, shown when > 0, sub-label uses `WRAP_YEAR`.
  - persona: `selectPersona({ launches: stats.launchCount, upvotes: stats.upvotesReceived, bestYearlyRank: stats.bestYearlyRank, hunted: profile.huntedCount, supported: profile.votedCount })`.
  - final: `FinalCard` gets the profile, `stats` and persona; its best product is `stats.bestLaunch` with that launch's own ranks; totals from `stats`. PNG filename and labels use `WRAP_YEAR`.
- [ ] **Step 4: Fix `ProductDetail`**: takes `Launch`; year label from `getLaunchYear(launch)`; the daily and weekly rank boxes render only when the rank is not null.
- [ ] **Step 5: Replace story "2025" strings** with `WRAP_YEAR` in `WrappedApp`, `Landing`, `FinalCard`, `SupportedProducts`, `UserMarquee`, `lib/personas.ts` copy. Leave `app/layout.tsx`, `Roadmap.tsx`, `SignIn.tsx` badge, `ProductHuntBadge.tsx`.
- [ ] **Step 6: Verify** `bun run test`, `bunx tsc --noEmit`, `bun run lint`, `bun run build` all clean. Report any file over 400 lines.

### Task 5: Snapshot table and write

**Files:**
- Modify: `db/schema.ts`, `app/actions/getUserData.ts`
- Create: `lib/snapshot.ts`, `db/migrations/0004_*.sql` (generated) plus its meta files
- Test: `lib/snapshot.test.ts`

**Interfaces:**
- Consumes: `WrapProfile`, `YearStats`, `getYearStats`, `WRAP_YEAR`.
- Produces:
  - `db/schema.ts`: `wrap_snapshots` table, TS keys camelCase: `id` (uuid pk, defaultRandom), `username` (varchar 255, not null), `year` (integer, not null), `avatarUrl` (`avatar_url` text), `launches`, `votesReceived` (`votes_received`), `comments`, `numberOneCount` (`number_one_count`) (integer, not null), `bestDailyRank` (`best_daily_rank`), `bestYearlyRank` (`best_yearly_rank`) (integer, nullable), `createdAt`, `updatedAt` (timestamptz, not null, defaultNow). Unique index on `(username, year)`. `makers_table` gets `leaderboard_opt_out` (boolean, not null, default false).
  - `lib/snapshot.ts`: `export type SnapshotRow = { username: string; year: number; avatarUrl: string; launches: number; votesReceived: number; comments: number; numberOneCount: number; bestDailyRank: number | null; bestYearlyRank: number | null }`, `export function toSnapshotRow(profile: WrapProfile, stats: YearStats): SnapshotRow`, `export function shouldWriteSnapshot(input: { isTruncated: boolean; launchCount: number; optedOut: boolean }): boolean`.

- [ ] **Step 1: Write `lib/snapshot.test.ts`**: `toSnapshotRow` maps every field and has no `votedCount`, `huntedCount` or persona key; `shouldWriteSnapshot` true only for `{ false, 1, false }`; false when truncated, when `launchCount 0`, when `optedOut`.
- [ ] **Step 2: Run** `bun run test` (fail), implement `lib/snapshot.ts`, run again (pass).
- [ ] **Step 3: Schema + migration.** Edit `db/schema.ts`, run `bunx drizzle-kit generate --name wrap_snapshots`. Read the generated SQL. It must contain only `CREATE TABLE "wrap_snapshots"`, its unique index, and `ALTER TABLE "makers" ADD COLUMN "leaderboard_opt_out"`. If it contains anything else (e.g. `upvotes` drift), stop and report it verbatim. Do not apply the migration.
- [ ] **Step 4: Write path in `getUserData`.** After `recordMaker`, read the maker's `leaderboard_opt_out`, compute `getYearStats(launches, WRAP_YEAR)`, and if `shouldWriteSnapshot` upsert `toSnapshotRow(...)` on conflict `(username, year)` updating every stat column and `updatedAt`. Wrap the whole snapshot step in try/catch with `console.error`, never failing the wrap.
- [ ] **Step 5: Verify** `bun run test`, `bunx tsc --noEmit`, `bun run lint` clean.

### Task 6: Remove my stats, disclosure, README

**Files:**
- Create: `app/actions/removeMyStats.ts`
- Modify: `components/FinalCard.tsx`, `components/SignIn.tsx`, `README.md`, `lib/auth-messages.ts`
- Test: `lib/auth-messages.test.ts`

**Interfaces:**
- Consumes: `VIEWER_USERNAME_QUERY`, `classifyViewerUsername`, `getSessionToken`, `deleteSession`, `getResultErrorMessage`, `WRAP_YEAR`.
- Produces: `removeMyStats(): Promise<{ ok: true } | { ok: false; error: GetUserDataError }>` (`'use server'`). `lib/auth-messages.ts`: `export const STATS_MESSAGES = { removed: 'Stats removed', remove: 'Remove my stats' }` and `export function getStatsDisclosure(year: number): string` returning the exact trust line from Global Constraints.

- [ ] **Step 1: Tests** in `lib/auth-messages.test.ts` for `STATS_MESSAGES` values and `getStatsDisclosure(2026)` exact string; no em dash in any of them. Run, expect fail; implement; run, expect pass.
- [ ] **Step 2: `removeMyStats`**: token from session (unauthenticated if none); POST `VIEWER_USERNAME_QUERY`; `classifyViewerUsername`; on `unauthenticated` `deleteSession()`; then delete every `wrap_snapshots` row for that username and upsert `makers` `(username, leaderboard_opt_out = true)` (insert or update). DB errors are logged and return `ph_error`. The username never comes from the client.
- [ ] **Step 3: Final card control**: next to "Sign out", a small text button with `STATS_MESSAGES.remove`, same visual weight as "Sign out". While pending it is disabled; on success it reads `STATS_MESSAGES.removed` and stays disabled; on error the existing toast shows `getResultErrorMessage(error)`.
- [ ] **Step 4: Sign-in trust list** gets `getStatsDisclosure(WRAP_YEAR)` as a fourth line, same style as the others.
- [ ] **Step 5: README privacy section**: replace "only the public username is saved" with what is saved now (username for the marquee; per-year launch stats: launches, upvotes received, comments, #1 finishes, best ranks; never the login, private upvotes or hunts) and how to remove it.
- [ ] **Step 6: Verify** `bun run test`, `bunx tsc --noEmit`, `bun run lint`, `bun run build` clean.

### Controller step (not a subagent task): apply the migration

- Read-only check: `SELECT * FROM drizzle.__drizzle_migrations ORDER BY created_at` on production (Neon MCP `run_sql`), compare hashes/count with `db/migrations/meta/_journal.json`.
- If production tracks 0000-0003, apply with `bunx drizzle-kit migrate`. If not, apply only the 0004 SQL statements and report the drift to the maker.
- Verify: `SELECT column_name FROM information_schema.columns WHERE table_name IN ('wrap_snapshots','makers')`.
- Measure the trimmed query once: note `X-Rate-Limit-Remaining` before and after one wrap (temporary local logging, removed before commit). If PH returns the complexity-cap error, lower `LAUNCH_PAGE_SIZE`.
- Manual check with the maker's session on `bun run dev:https`: numbers match the PH profile for 2026, a snapshot row appears, "Remove my stats" deletes it, re-wrapping writes nothing.
