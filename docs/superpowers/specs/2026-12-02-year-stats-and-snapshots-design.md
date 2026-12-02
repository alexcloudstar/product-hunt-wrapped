# Year-correct stats and wrap snapshots: design

Date: 2026-12-02. Branch: `feat/year-stats` (off `2026`). Covers `features.md` item 3 (P0) and the storage half of item 7.

## Why

- Launch feedback: a maker saw launches from earlier years in their 2025 wrap. Every number in the story is all-time today, and several only cover the first 20 launches (PH's default page), so they are not even correct all-time.
- The maker wants a profile page next (item 4), with a card per year. That needs per-year stats, and stored stats so past years show without refetching. Snapshots also power the leaderboard, persona rarity and year-over-year later.

## Goals

- Every launch-based number in the story covers one year: `WRAP_YEAR` (2026).
- Read every page of the maker's launches, not just the first 20.
- One definition of "best product", used everywhere.
- No `#null` ranks and no crash on a null `scheduledAt`.
- Save a stats snapshot per maker per year, on by default, never the token. Disclose it at sign-in. One tap removes it, and removal sticks.

## Non-goals

- The profile page and year picker (item 4). This branch only wraps `WRAP_YEAR`. A 2025 replay comes with the profile.
- Persona rebalance for single-year inputs (item 4).
- Leaderboard page, rarity, year-over-year (items 7, M1, M3).
- Exact per-year "products supported" and "products hunted" counts (see below).

## Anti-goals

- Spending the app-wide PH quota on one heavy user so everyone else gets rate limited.
- Storing anything derived from the maker's private upvotes in a snapshot.
- Letting anyone write or delete someone else's snapshot.
- A "remove me" that silently re-adds the maker on their next wrap.

## Constraints (from the PH API research, `scratchpad/year-stats/ph-api.md`)

- `madePosts`, `votedPosts`, `submittedPosts` take only `first/after/last/before`. No date filter, no `order` arg. Order is undocumented, so sort in our code and never stop paging early.
- Max `first` is 20. `pageInfo { hasNextPage endCursor }` and `totalCount` exist.
- Rate limit: 6250 complexity points per 15 min per app (shared by all users). Headers `X-Rate-Limit-Limit/-Remaining/-Reset`. HTTP 429 or a 200 body with `errors[0].error = "rate_limit_reached"`.
- A single query is capped at complexity 1000. The formula is unpublished and the simple per-field estimate undercounts by about 6.6x.
- `featuredAt` is nullable. Null means the launch was never featured, so it is excluded from every year.

## Approaches considered

1. **Page through launches, filter by year in our code** (chosen). One paginated `madePosts` fetch with a trimmed field list, then a pure function computes any year's stats. Typical makers need 1 request. Cost scales with launches, which are few.
2. **Also page through every upvoted and hunted post** for exact per-year "supported" and "hunted" counts. Rejected for now: 5,678 upvotes is about 284 pages and an estimated 11k+ points, nearly twice the whole app's 15-minute budget, for one user.
3. **Use `Query.posts(postedAfter, postedBefore)`** to get a year's posts cheaply. Rejected: it has no maker filter, so it can't find one maker's launches.

## Design

### Data fetch (server, `app/actions/getUserData.ts`)

- Trim the query to the fields the app reads. Drop the `makers { ... madePosts }` block and every unread field (list in `scratchpad/year-stats/code-map.md`).
- Page `madePosts(first: LAUNCH_PAGE_SIZE, after: $cursor)` until `hasNextPage` is false. `LAUNCH_PAGE_SIZE` starts at 20. If PH answers with the complexity-cap error, lower it (named constant) after measuring.
- Hard stop at `MAX_LAUNCH_PAGES` (named constant, e.g. 25 = 500 launches) so one account can't drain the quota. If hit, use what was read and log it.
- Treat a 200 body whose error is `rate_limit_reached` as `rate_limited` (today it would be `ph_error`).
- `votedPosts` and `submittedPosts`: keep `totalCount` only.
- Return a normalized shape instead of the raw GraphQL JSON: profile fields, `launches: Launch[]` (all years), `votedCount`, `huntedCount`. Pagination is a pure helper that takes a fetch function, so it is tested without the network.

### Year logic (pure, `lib/`)

- `lib/year.ts`: `WRAP_YEAR = 2026`.
- `lib/year-stats.ts`: `getYearStats(launches, year)` returns the year's launches (sorted best first), launch count, upvotes received, comments, `numberOneCount` (dailyRank 1), and `bestLaunch`.
- **Best launch, one definition:** lowest `dailyRank`; ties broken by higher `votesCount`; launches with no `dailyRank` rank after all ranked ones, then by `votesCount`. The rank slide and final card use this launch. Persona uses the separate minimum ranks (see Calls). The final card's "Global Rank" shows that same launch's `yearlyRank`.
- Product slides: the top 3 of the sorted year launches, not API order.

### Story (client)

- `WrappedApp` and slides read `getYearStats(..., WRAP_YEAR)` instead of raw nodes and all-time `totalCount`.
- Story text uses `WRAP_YEAR` instead of hardcoded "2025" (`WrappedApp`, `Landing`, `FinalCard` incl. PNG filename, `SupportedProducts`, `UserMarquee`, `lib/personas.ts` copy). Left alone: the 2025 PH badge (that launch exists), `app/layout.tsx` metadata and `Roadmap.tsx` copy (separate SEO/copy pass).
- "Products supported" and "products hunted" slides keep the all-time counts, labeled all-time (e.g. "products supported, all time"). Exact per-year counts are listed as unaffordable in `features.md`.
- Zero launches in the year: the summary shows 0, product/rank/votes slides are skipped (existing slide logic), the rest still plays.
- `ProductDetail`: hide the rank pill when `dailyRank`/`weeklyRank` is null; take the year from `featuredAt` (always set for year launches), never `scheduledAt.slice`.
- Persona: `selectPersona` keeps its thresholds; inputs become the year's launches, upvotes and best yearly rank. Hunted and supported stay all-time. The skew this causes is item 4's rebalance.

### Snapshots (DB)

- New table `wrap_snapshots`: `id uuid pk`, `username varchar(255) not null`, `year integer not null`, `avatar_url text`, `launches integer not null`, `votes_received integer not null`, `comments integer not null`, `number_one_count integer not null`, `best_daily_rank integer null`, `best_yearly_rank integer null`, `created_at`, `updated_at` (timestamptz). Unique `(username, year)`.
- `makers` gets `leaderboard_opt_out boolean not null default false`.
- **Write:** in `getUserData`, after a successful fetch, the server computes the `WRAP_YEAR` stats itself and upserts the snapshot, unless the maker opted out. The client never sends stats. A DB failure is logged and never breaks the wrap (same as `recordMaker` today).
- **Not stored:** products supported or hunted, the token, anything from private upvotes.
- **Remove:** server action `removeMyStats()`. It reads the session token, asks PH for `viewer { user { username } }`, deletes that username's snapshots for every year, and sets `leaderboard_opt_out = true`. It never takes a username from the client. Future wraps skip the write while opted out.
- **Disclosure:** the sign-in trust list gets a line like "Your launch stats are saved for the 2026 leaderboard. Remove them anytime." README privacy section updated to match.
- **Final card:** a small text control "Remove my stats", matching "Sign out". After success it reads "Stats removed". Errors show the existing toast.
- **No persona in the snapshot (maker decision).** Today's PILLAR persona comes from private upvotes, so storing it would leak them. Once item 4 rebalances personas to launch data only, a one-off script derives each row's persona from the stored launch columns. That works without any tokens, because those columns are stored.
- **Migration (maker decision: production now).** `drizzle-kit generate`, review the SQL (the `upvotes` schema drift may add unrelated statements; strip or flag them). Before applying, check with a read-only SELECT how production tracks migrations (`drizzle.__drizzle_migrations`), so applying doesn't re-run 0000-0003. Then apply to the production Neon database. The change is additive, so the live `main` deploy is unaffected. Local test wraps write real rows; the maker accepted that.

## Testing

- node:test, tests first, for: pagination helper (multi-page, hasNextPage false on page 1, MAX_LAUNCH_PAGES stop, rate-limit error mid-way), `getYearStats` (year boundaries in UTC, null `featuredAt`, ties, unranked launches, zero launches), the best-launch rule, snapshot row mapping, and the `rate_limit_reached` classification.
- Manual: wrap with a real session on `bun run dev:https`, check the numbers against the maker's PH profile for 2026, remove stats and wrap again (row stays deleted).
- One real request measures the trimmed query's complexity via `X-Rate-Limit-Remaining` before and after, to confirm `LAUNCH_PAGE_SIZE` fits under the 1000 cap.

## Left to the builder

- File layout inside `lib/` and component boundaries, within the 400-line file cap.
- Exact copy for the all-time labels, disclosure line and remove control (short, plain, no em dashes).
- Whether `getUserData` returns the computed `WRAP_YEAR` stats alongside the launches or the client computes them from the launches (both use the same pure function).

## Calls made by Claude (maker can override)

- Supported and hunted stay all-time and labeled, rather than paying for exact per-year counts.
- Best launch = lowest `dailyRank`, ties by votes.
- `MAX_LAUNCH_PAGES` cap to protect the shared quota.
- Opt-out stored as a flag on `makers`, so removal sticks. There is no "add me back" control yet.
- **Year boundaries use Pacific time (`America/Los_Angeles`)**, the timezone PH days run on, so a Dec 31 evening launch counts in the year the maker sees on PH.
- **A launch's date is `featuredAt`, else `scheduledAt`, else `createdAt`.** Unfeatured launches still count as launches in their year. They carry no ranks, so they never become the best launch.
- **Partial fetches:** a rate-limit or PH error mid-paging returns that error (`rate_limited` / `ph_error`). No partial stats are shown and nothing is written. Hitting `MAX_LAUNCH_PAGES` shows the stats from what was read but skips the snapshot write, so a truncated row never overwrites a correct one.
- **Zero launches in the year:** the story plays, but no snapshot row is written, so empty makers don't appear on the leaderboard.
- **Ranks are separate stats:** `bestDailyRank` and `bestYearlyRank` are each the minimum across the year's launches (nulls ignored). Persona and the snapshot use these. The final card shows the best launch (by the rule above) with that launch's own ranks.
- **`removeMyStats` upserts the `makers` row** before setting the flag, so opting out works even if the maker was never recorded.
