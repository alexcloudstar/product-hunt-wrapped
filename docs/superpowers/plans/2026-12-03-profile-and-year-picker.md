# Profile, year picker and public page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** After sign-in the maker lands on a profile with a card per year, can play any year's story, gets one of 12 rebuilt launch-only personas, and has a public page at `/@username` with its own link preview.

**Architecture:** One `YearSummary` shape feeds personas, year cards and the link preview, mapped either from live `YearStats` (private profile and story) or from a `wrap_snapshots` row (public page). The private profile lives inside `WrappedApp` at `/` and reuses the one sign-in fetch. The public page is a server route behind a `/@:username` rewrite that reads only saved rows.

**Tech Stack:** Next.js 16.5 App Router, React 19.3, TypeScript 6, Tailwind 4 (`@theme` tokens in `app/globals.css`), framer-motion 14, Drizzle 0.45 on Neon (neon-http), `next/og`, node:test via tsx, Bun.

**Spec:** `docs/superpowers/specs/2026-12-03-profile-and-year-picker-design.md` (read the "Decisions from the builder check" section; it overrides earlier lines it contradicts).

## Global Constraints

- Branch `feat/profile`. Implementers make no commits, pushes, stashes or branches. Bun only: `bun run test`, `bunx tsc --noEmit`, `bun run lint`, `bun run build`. No new dependencies (`next/og` ships with `next`).
- Before using any Next API (rewrites, dynamic routes, `generateMetadata`, `opengraph-image`, `ImageResponse`, `notFound`), read its page under `node_modules/next/dist/docs/`.
- Tests first for every task (the maker's hook blocks source edits until a test file changed). Write/Edit tools only, never shell edits. Files under 400 lines.
- Code style: no comments, no `any`, no `console.log` (`console.error` only in catch blocks that also return an error), `cn()` from `@/lib/utils` for any combined className, no inline `style`, named constants, no em dashes anywhere (code, copy, tests).
- Persona thresholds, names and card lines exactly as the spec's persona table. `{year}` in The Rising Star line is the summary's year.
- Phone/desktop switch at Tailwind `lg` (1024 px): tabs with one big card below `lg`, stacked cards at `lg` and up. Profile column on desktop is 240 px wide.
- Public page shows a snapshot row only when `year < WRAP_YEAR` or `revealed_at` is not null, and only when `makers.public_consent_at` is not null and `makers.leaderboard_opt_out` is false.
- Never take a username from the client for any write or delete. Server actions get it from PH with the session token.
- Never touch `.env*`. Never run SQL against any database. The controller applies migration 0005 to prod after the maker approves it.

## Review Focus

1. Replaying 2025 then pressing Start Over, then wrapping 2026: the 2026 story starts at slide 0 with 2026 slides, never leftover 2025 state. Task 6 (`getStoryStartState` test).
2. A maker with zero launches ever: profile shows only the current-year card (The Rising Star), no public link, no crash. Task 2 (`getProfileYears([], 2026)` test) and Task 7 (`getProfileView` test).
3. `/@AlexCloudStar` finds the row saved as `alexcloudstar`. Task 5 (`normalizeUsername` test).
4. An opted-out maker: public page 404, link preview falls back to the default image, profile shows "Removed" disabled and no public link. Task 5 and Task 7 tests.
5. A truncated wrap (launches past the page cap): no rows written, no stale rows deleted. Task 3 (`planSnapshotWrite` test).

---

### Task 1: Year summary and rebuilt personas

**Files:**
- Create: `lib/year-summary.ts`, `lib/year-summary.test.ts`
- Rewrite: `lib/personas.ts`, `lib/personas.test.ts`
- Modify (call sites only, to keep the build green): `components/WrappedApp.tsx`, `components/WrapSlides.tsx`, `components/PersonaReveal.tsx` if its prop type changes

**Interfaces:**
- Produces:
  - `export type YearSummary = { year: number; launches: number; upvotes: number; comments: number; numberOneCount: number; bestDailyRank: number | null; bestYearlyRank: number | null; bestLaunchThumbnailUrl: string | null }`
  - `export function summarizeYearStats(stats: YearStats, bestLaunchThumbnailUrl: string | null): YearSummary`
  - `export type PersonaKey = 'LEGEND' | 'GLOBAL' | 'CHAMPION' | 'PODIUM' | 'SHARPSHOOTER' | 'TOP_TEN' | 'BLITZSCALER' | 'SERIAL' | 'CONVERSATION' | 'STEADY' | 'ARCHITECT' | 'RISING'`
  - `export type Persona = { key: PersonaKey; name: string; desc: string }`
  - `export function selectPersona(summary: YearSummary): Persona`
  - `export function getNarrative(username: string, year: number): string` (same `username.length % NARRATIVES.length` pick as today, year in the copy)

- [ ] **Step 1: Tests in `lib/personas.test.ts`** (replace the old file; build summaries with a `withSummary(overrides)` helper over an all-zero 2026 summary with null ranks):
  - LEGEND: `bestYearlyRank: 99` is LEGEND; `bestYearlyRank: 100` is not; `numberOneCount: 2` is LEGEND; `numberOneCount: 1` is CHAMPION.
  - GLOBAL: `bestYearlyRank: 999` is GLOBAL; `1000` is not.
  - CHAMPION wins over BLITZSCALER: `{ numberOneCount: 1, upvotes: 600, launches: 1 }` is CHAMPION.
  - PODIUM: `bestDailyRank` 2 and 3 are PODIUM; 4 is not.
  - SHARPSHOOTER: `{ launches: 1, bestDailyRank: 4 }` and `{ launches: 1, bestDailyRank: 10 }` are SHARPSHOOTER; `{ launches: 2, bestDailyRank: 4 }` is TOP_TEN; `{ launches: 1, bestDailyRank: 11 }` is ARCHITECT.
  - BLITZSCALER: `upvotes: 501` is BLITZSCALER; `500` is not.
  - SERIAL: `launches: 3` is SERIAL; CONVERSATION: `{ launches: 2, comments: 100 }` is CONVERSATION, `comments: 99` with 2 launches is STEADY.
  - ARCHITECT: `launches: 1` is ARCHITECT. RISING: `launches: 0` is RISING and its `desc` is `'2025 was the warm-up.'` for a 2025 summary.
  - Null ranks never match a rank rule: `{ launches: 1, bestDailyRank: null, bestYearlyRank: null }` is ARCHITECT.
  - Every persona `name` and `desc` matches the spec table exactly; no `desc` contains U+2014.
  - `getNarrative('abc', 2025)` contains no `2026`.
- [ ] **Step 2: Tests in `lib/year-summary.test.ts`:** `summarizeYearStats` maps `launchCount`, `upvotesReceived`, `comments`, `numberOneCount`, `bestDailyRank`, `bestYearlyRank`, `year` and passes the thumbnail through (null stays null).
- [ ] **Step 3:** `bun run test`, expect both files to fail. Implement. Thresholds are named constants. Run again, expect pass.
- [ ] **Step 4:** Update call sites: `WrappedApp` computes `selectPersona(summarizeYearStats(stats, null))`; `WrapSlides` uses `getNarrative(profile.username, stats.year)`. Remove `PersonaInput`, `PERSONAS` exports only if nothing else imports them.
- [ ] **Step 5:** `bun run test`, `bunx tsc --noEmit`, `bun run lint` clean.

### Task 2: Profile years and the PH data additions

**Files:**
- Create: `lib/profile-years.ts`, `lib/profile-years.test.ts`, `lib/ph-thumbnails.ts`, `lib/ph-thumbnails.test.ts`
- Modify: `lib/ph-query.ts`, `lib/ph-response.ts`, `lib/ph-response.test.ts`, `lib/ph-pager.ts`, `lib/ph-pager.test.ts`

**Interfaces:**
- Consumes: `Launch`, `getLaunchYear`, `getYearStats` from `lib/year-stats.ts`.
- Produces:
  - `export function getProfileYears(launches: Launch[], currentYear: number): number[]` (every year with at least one launch plus `currentYear`, newest first, no duplicates)
  - `WrapProfile` gains `headline: string | null`; `WRAP_QUERY` requests `headline` on the viewer user.
  - `export const THUMBNAILS_QUERY_NAME = 'LaunchThumbnails'`
  - `export function buildThumbnailsQuery(launchIds: string[]): string` (one aliased `post(id:)` per id, alias `p0`, `p1`, ..., each selecting `thumbnail { url }`; ids passed as GraphQL variables `$id0`, `$id1`, ... of type `ID!`, never interpolated into the query text)
  - `export function buildThumbnailsVariables(launchIds: string[]): Record<string, string>`
  - `export function readThumbnailUrls(launchIds: string[], body: unknown): Record<string, string | null>` (launch id to url, null when missing or malformed)
  - `export function getBestLaunchIds(launches: Launch[], years: number[]): string[]` (each year's `getYearStats(...).bestLaunch?.id`, skipping years with none)

Ruling: thumbnails always come from the separate small query, not the launch pages. Its cost grows with the number of years, not launches, so the spec's 10% ceiling on the per-page cost is met by construction. `headline` is one scalar on the viewer, added to `WRAP_QUERY`. The controller re-measures the page cost with a real session afterwards.

- [ ] **Step 1: Tests:**
  - `getProfileYears([], 2026)` is `[2026]`; launches in 2024 and 2025 (two in 2025) with current 2026 give `[2026, 2025, 2024]`; a 2026 launch gives no duplicate.
  - `buildThumbnailsQuery(['1','2'])` contains `p0: post(id: $id0)` and `p1: post(id: $id1)` and `thumbnail { url }`, and does not contain the ids; `buildThumbnailsVariables(['1','2'])` is `{ id0: '1', id1: '2' }`; `buildThumbnailsQuery([])` throws.
  - `readThumbnailUrls(['1','2'], { data: { p0: { thumbnail: { url: 'a' } }, p1: null } })` is `{ '1': 'a', '2': null }`; a non-object body gives all null.
  - `getBestLaunchIds` returns one id per year with launches, the best launch by `compareLaunches`.
  - `classifyPhResponse` accepts a page with `headline: null` and with a string; the pager copies `headline` into `WrapProfile` (null when missing).
- [ ] **Step 2:** Run, expect failures. Implement. Run, expect pass.
- [ ] **Step 3:** `bun run test`, `bunx tsc --noEmit`, `bun run lint` clean.

### Task 3: Schema, migration 0005, saving every year, consent

**Files:**
- Modify: `db/schema.ts`, `lib/snapshot.ts`, `lib/snapshot.test.ts`, `app/actions/getUserData.ts`, `lib/ph-response.ts` (result type), `lib/auth-messages.ts`, `lib/auth-messages.test.ts`
- Create: `db/migrations/0005_profile_public_page.sql`

**Interfaces:**
- Consumes: Task 1 `summarizeYearStats`; Task 2 `getProfileYears`, `getBestLaunchIds`, `buildThumbnailsQuery`, `buildThumbnailsVariables`, `readThumbnailUrls`, `WrapProfile.headline`; existing `postPhGraphql`.
- Produces:
  - Schema: `wrap_snapshots` gains `name: text('name')`, `headline: text('headline')`, `bestLaunchThumbnailUrl: text('best_launch_thumbnail_url')`, `revealedAt: timestamp('revealed_at', { withTimezone: true })`; `makers_table` gains `public_consent_at: timestamp('public_consent_at', { withTimezone: true })`. All nullable.
  - `export function toSnapshotRows(profile: WrapProfile, launches: Launch[], thumbnails: Record<string, string | null>): SnapshotRow[]` (one row per year with at least one launch; `SnapshotRow` gains `name`, `headline`, `bestLaunchThumbnailUrl`)
  - `export type SnapshotWritePlan = { rows: SnapshotRow[]; staleYearsCutoff: number[] | null }` and `export function planSnapshotWrite(input: { isTruncated: boolean; optedOut: boolean; rows: SnapshotRow[] }): SnapshotWritePlan | null` (null when truncated or opted out; otherwise `staleYearsCutoff` is the list of years being written, so rows for any other year are deleted)
  - `GetUserDataResult` success becomes `{ ok: true; data: WrapData; account: WrapAccount }` with `export type WrapAccount = { hasOptedOut: boolean; hasPublicPage: boolean; thumbnails: Record<string, string | null> }`
  - `getStatsDisclosure(year)` returns exactly: `` `Your ${year} launch stats appear on your public page and the leaderboard. Remove them anytime.` ``

- [ ] **Step 1: Tests:**
  - `toSnapshotRows` with launches in 2024 and 2026 gives two rows, years 2024 and 2026, each with that year's counts, `name` and `headline` from the profile, and the thumbnail of that year's best launch (null when absent from the map). No launches gives `[]`.
  - `planSnapshotWrite` returns null when `isTruncated` or `optedOut`; otherwise returns the rows and `staleYearsCutoff` equal to their years; with zero rows it returns `{ rows: [], staleYearsCutoff: [] }` (so every saved row is stale and gets deleted).
  - `getStatsDisclosure(2026)` equals the string above and contains no U+2014.
- [ ] **Step 2:** Run, expect failures. Implement the pure functions. Run, expect pass.
- [ ] **Step 3: Migration file** `0005_profile_public_page.sql`, hand-written in the 0004 style with `--> statement-breakpoint` between statements: four `ALTER TABLE "wrap_snapshots" ADD COLUMN ...` and one `ALTER TABLE "makers" ADD COLUMN "public_consent_at" timestamp with time zone`. Do not run drizzle-kit and do not touch `db/migrations/meta`.
- [ ] **Step 4: `getUserData`:**
  - After `collectWrapData`, fetch thumbnails with one `postPhGraphql` call for `getBestLaunchIds(launches, getProfileYears(launches, WRAP_YEAR))` (skip the call when the list is empty). A failed thumbnail call logs with `console.error` and continues with all-null thumbnails; it never fails the wrap.
  - Upsert the maker with `public_consent_at: sql\`now()\`` (insert and on conflict), replacing `recordMaker`'s do-nothing insert; keep `revalidatePath('/')` on first insert only.
  - Apply `planSnapshotWrite`: upsert every row (set all value columns plus `updatedAt`, never touch `revealedAt`), then delete that username's rows whose year is not in `staleYearsCutoff`. Wrap the DB work in the existing try/catch pattern; a DB failure never fails the wrap.
  - Return `account` with `hasOptedOut`, `hasPublicPage` (`!hasOptedOut` and at least one row written this wrap) and `thumbnails`.
- [ ] **Step 5:** `bun run test`, `bunx tsc --noEmit`, `bun run lint` clean. Report the full SQL of 0005 in the report file.

### Task 4: Reveal action

**Files:**
- Create: `app/actions/revealYear.ts`, `lib/reveal.ts`, `lib/reveal.test.ts`

**Interfaces:**
- Consumes: `getSessionToken`, `deleteSession`, `postPhGraphql`, `VIEWER_USERNAME_QUERY`, `classifyViewerUsername`, `WRAP_YEAR`.
- Produces:
  - `export const FIRST_WRAP_YEAR = 2013` and `export function isRevealableYear(year: unknown, currentYear: number): year is number` in `lib/reveal.ts` (integer, `FIRST_WRAP_YEAR <= year <= currentYear`)
  - `export const revealYear = async (year: number): Promise<{ ok: true } | { ok: false; error: GetUserDataError | 'invalid_year' }>` in `app/actions/revealYear.ts` (`'use server'`; validates the year, gets the username from PH, sets `revealed_at = now()` on that username's row for that year only where it is null; same error handling shape as `removeMyStats`)

- [ ] **Step 1: Tests:** `isRevealableYear` true for 2013, 2025, 2026 with current 2026; false for 2012, 2027, 2025.5, `'2025'`, `NaN`, `null`.
- [ ] **Step 2:** Run, expect failure. Implement both files. Run, expect pass.
- [ ] **Step 3:** `bun run test`, `bunx tsc --noEmit`, `bun run lint` clean.

### Task 5: Public profile data

**Files:**
- Create: `lib/public-profile.ts`, `lib/public-profile.test.ts`, `app/actions/getPublicProfile.ts` (server-only loader, not a client-callable action: export a plain async function from a file without `'use server'`, imported only by server components)

**Interfaces:**
- Consumes: Task 1 `YearSummary`, `selectPersona`; schema from Task 3.
- Produces:
  - `export function normalizeUsername(raw: string): string | null` (decodes URI, strips one leading `@`, lowercases, returns null unless it matches `/^[a-z0-9_]{1,255}$/`)
  - `export type PublicMaker = { username: string; name: string | null; headline: string | null; avatarUrl: string | null; years: YearSummary[] }` (years newest first)
  - `export type PublicProfileResult = { status: 'found'; maker: PublicMaker } | { status: 'not_found' }`
  - `export function buildPublicProfile(input: { maker: { optedOut: boolean; publicConsentAt: Date | null } | null; rows: PublicSnapshotRow[]; currentYear: number }): PublicProfileResult` where `PublicSnapshotRow` is the selected row shape (year, counts, ranks, name, headline, avatarUrl, bestLaunchThumbnailUrl, revealedAt). Identity fields come from the newest visible row.
  - `export async function getPublicProfile(rawUsername: string): Promise<PublicProfileResult>` (normalizes, then one query for the maker by `lower(username)` and one for their rows; invalid username is `not_found`)

- [ ] **Step 1: Tests for `buildPublicProfile` and `normalizeUsername`:**
  - No maker, opted-out maker, maker with null `publicConsentAt`: all `not_found`.
  - Rows 2025 (revealed null) and 2026 (revealed null), current 2026: found with only 2025. Same with 2026 `revealedAt` set: both, 2026 first.
  - Only an unrevealed 2026 row: `not_found`.
  - `normalizeUsername('@AlexCloudStar')` is `'alexcloudstar'`; `'%40alex'` is `'alex'`; `'bad name'`, `''`, `'a/b'` are null.
- [ ] **Step 2:** Run, expect failure. Implement. Run, expect pass.
- [ ] **Step 3:** `bun run test`, `bunx tsc --noEmit`, `bun run lint` clean.

### Task 6: Story for any year

**Files:**
- Create: `lib/story-state.ts`, `lib/story-state.test.ts`, `components/useWrapStory.ts`
- Modify: `components/WrappedApp.tsx`, `components/WrapSlides.tsx`, `components/FinalCard.tsx`

**Interfaces:**
- Consumes: Task 1 personas and summary; Task 3 `WrapAccount`; Task 4 `revealYear`.
- Produces:
  - `export type StoryStart = { year: number; step: 0 }` and `export function getStoryStartState(year: number): StoryStart` in `lib/story-state.ts`, plus `export function buildSlides(input: { stats: YearStats; votedCount: number; huntedCount: number }): string[]` (moved verbatim from `WrappedApp`'s `slides` memo, keyed by `SLIDE`)
  - `useWrapStory` hook owning: `wrapData`, `account`, `selectedYear`, `step`, `analyzing`, `analysisText`, slide list, persona, navigation (`goNext`, `prev`), pointer handlers, `startYear(year)`, `returnToProfile()`, and the analysis timers (cleared on unmount and on `returnToProfile`)
  - `WrapSlides` and `FinalCard` take `year: number` and use it wherever they used `WRAP_YEAR` (summary label, total upvotes label, final card "Total Votes {year}", PNG file name `${username}-wrapped-${year}.png`)
  - `FinalCard` calls `revealYear(year)` once on mount (errors logged, never shown) and its Start Over calls `returnToProfile`

- [ ] **Step 1: Tests:** `getStoryStartState(2025)` is `{ year: 2025, step: 0 }`; `buildSlides` for a year with 0 launches has no product slides and ends with persona trigger, reveal, final; with 5 launches has exactly 3 product slides; `votedCount: 0` drops the support slide.
- [ ] **Step 2:** Run, expect failure. Implement `lib/story-state.ts`, then move state into `useWrapStory` and thread `year`. `Landing` keeps working for now with "Start The Reel" starting `WRAP_YEAR` (Task 7 replaces it). `WrappedApp.tsx` ends under 200 lines.
- [ ] **Step 3:** `bun run test`, `bunx tsc --noEmit`, `bun run lint` clean.

### Task 7: Private profile

**Files:**
- Create: `lib/profile-view.ts`, `lib/profile-view.test.ts`, `components/YearCard.tsx`, `components/ProfileScreen.tsx`, `components/ProfileIdentity.tsx`
- Modify: `components/WrappedApp.tsx`, `components/useWrapStory.ts`, `lib/auth-messages.ts` if new copy constants are needed
- Delete: `components/Landing.tsx`

**Interfaces:**
- Consumes: Tasks 1-6.
- Produces:
  - `export type YearCardModel = { summary: YearSummary; persona: Persona | null; isCurrentYear: boolean; isTeased: boolean }`
  - `export function getProfileView(input: { launches: Launch[]; currentYear: number; thumbnails: Record<string, string | null>; revealedYears: number[] }): YearCardModel[]` (one model per `getProfileYears` year, newest first; `isTeased` and `persona: null` for the current year unless it is in `revealedYears`)
  - `export const PUBLIC_PATH_PREFIX = '/@'` and `export function getPublicProfilePath(username: string): string` and `export function getProductHuntProfileUrl(username: string): string` (`https://www.producthunt.com/@${username}`)
  - `YearCard` props: `{ model: YearCardModel; variant: 'compact' | 'full'; action?: ReactNode }`. Used by Task 8 with `action` omitted.

- [ ] **Step 1: Tests:** `getProfileView` with no launches gives one teased 2026 card with null persona; with launches in 2025 and 2026 and `revealedYears: []` gives 2026 teased then 2025 with its persona; with `revealedYears: [2026]` the 2026 card is not teased. `getPublicProfilePath('alex')` is `'/@alex'`.
- [ ] **Step 2:** Run, expect failure. Implement the lib.
- [ ] **Step 3: UI**, matching the mockups in `.superpowers/brainstorm/5061-1796282984/content/profile-layout.html` (phone, option B) and `profile-desktop.html` (desktop, option A):
  - `ProfileScreen` replaces `Landing` at `step === -1`. Identity block: PH photo (`next/image`, `unoptimized`, `alt` = name), name, @username, headline, "View on Product Hunt", public page link only when `account.hasPublicPage`, Sign out form, Remove my stats (shows `STATS_MESSAGES.removed` and is disabled when `account.hasOptedOut` or after removing; on success also hides the public link).
  - Below `lg`: pill tabs (buttons, `aria-pressed`) over one `YearCard variant='full'`. At `lg`: 240 px identity column, current year wide on top, past years in a 2-column grid of `variant='compact'`.
  - Current-year card: teased shows launches and "?" for upvotes, best day, persona, button "Wrap your {year} →". Past years: button "Replay {year}". Both call `startYear(year)`.
  - `revealedYears` lives in `useWrapStory` state: a year is added when its final card is reached.
  - The public page link shows only when `account.hasPublicPage` and the page would have a visible year: at least one past-year card exists, or the current year is in `revealedYears`. Add `export function hasVisiblePublicYear(models: YearCardModel[], revealedYears: number[]): boolean` to `lib/profile-view.ts` with a test (only a teased current year gives false; adding it to `revealedYears` gives true; any past year gives true).
  - Delete `Landing.tsx`.
- [ ] **Step 4:** `bun run test`, `bunx tsc --noEmit`, `bun run lint`, `bun run build` clean. Every new file under 400 lines.

### Task 8: Public page and link preview

**Files:**
- Modify: `next.config.ts`
- Create: `app/u/[username]/page.tsx`, `app/u/[username]/not-found.tsx`, `app/u/[username]/opengraph-image.tsx`, `components/PublicProfile.tsx`, `components/ShareButton.tsx`, `lib/share.ts`, `lib/share.test.ts`

**Interfaces:**
- Consumes: Task 5 `getPublicProfile`, `normalizeUsername`; Task 7 `YearCard`, `getProductHuntProfileUrl`; Task 1 `selectPersona`.
- Produces:
  - Rewrite in `next.config.ts`: source `'/@:username'`, destination `'/u/:username'`.
  - `export function getShareText(username: string, persona: Persona, year: number): string` returning exactly `` `@${username} is ${persona.name} on Product Hunt Wrapped ${year}` ``
  - `export function getPublicPageTitle(username: string): string` returning `` `@${username}'s Product Hunt Wrapped` ``

- [ ] **Step 1: Tests:** `getShareText('alex', persona, 2026)` and `getPublicPageTitle('alex')` equal the strings above; neither contains U+2014.
- [ ] **Step 2:** Run, expect failure. Implement `lib/share.ts`. Run, expect pass.
- [ ] **Step 3: Route:**
  - `page.tsx` is a dynamic server component (no caching; read the Next 16.5 docs for how a page opts out of static rendering). It calls `getPublicProfile`; `not_found` calls `notFound()`.
  - `generateMetadata` sets the title from `getPublicPageTitle` and a description with the newest year's persona name.
  - `not-found.tsx` shows "Not wrapped yet" and a "Wrap your own year →" link to `/`.
- [ ] **Step 4: Page UI** per `.superpowers/brainstorm/5061-1796282984/content/public-page.html`:
  - Same breakpoint behaviour as the profile, `YearCard variant='full'` everywhere, with all six stats and no action.
  - Identity: photo, name, @username, headline, "Wrapped N years", "View on Product Hunt".
  - "Wrap your own year →" links to `/`.
  - `ShareButton` (client) uses `navigator.share` with `getShareText` and the page URL when available, otherwise copies the URL and shows "Link copied" for 2 seconds.
- [ ] **Step 5: `opengraph-image.tsx`:**
  - 1200x630 `ImageResponse` with the photo, @username, the newest year's persona name, launches, upvotes, best day and "PH WRAPPED." in PH orange.
  - For `not_found` it returns a plain branded image with "Product Hunt Wrapped" and no maker data.
  - If the avatar fetch fails, the image still renders without it.
- [ ] **Step 6:** `bun run test`, `bunx tsc --noEmit`, `bun run lint`, `bun run build` clean. Report the build's route table line for `/u/[username]`.

### Controller steps (not for implementers)

1. Show the maker the 0005 SQL, apply it to prod Neon after a clear yes, and verify the five columns with an `information_schema.columns` select.
2. With the maker signed in on `bun run dev:https`, measure `WRAP_QUERY` cost per page before and after `headline` and the thumbnails query cost, and record them in the spec.
3. Measure the profile and public page at 320x568, 375x667, 390x844, 1280x600, 1280x720, 1440x900 in the iframe setup: nothing clipped, no sideways overflow.
4. Open `/@<maker>` and its `opengraph-image` with a real row.
