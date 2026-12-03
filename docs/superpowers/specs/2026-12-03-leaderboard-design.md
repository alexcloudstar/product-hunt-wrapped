# Leaderboard (features.md item 7, plus M3 rarity): design

Status: approved with maker decisions of 2026-12-03 applied. The share card ("Maker Rank" row) belongs to the share lane; this feature only produces `account.leaderboardPositions`.

## 1. What and why

A public leaderboard per year (`/leaderboard/2026`) ranking wrapped makers by votes received, best rank or launches, filterable by persona. The maker's position ("#42 of 1,300 makers") is computed here and handed to the share lane for the final card. The sign-in page's "Recently Wrapped" marquee becomes the year's top makers. The launch post asked people to "drop your Persona and Global Rank"; a ranking gives them something to compete on and a reason to come back. PH redacts other users, so this can only come from our own `wrap_snapshots`.

"Global rank" means the maker's position among all wrapped makers on this leaderboard for that year, ranked by votes received. It is not the PH yearly rank.

## 2. What exists

- `db/schema.ts` `wrap_snapshots`: one row per (username, year), votes, launches, comments, #1s, best daily/yearly rank, name, avatar, `revealed_at`. Only unique index is (username, year).
- `db/schema.ts` `makers`: `leaderboard_opt_out`, `public_consent_at`.
- Public gates: `app/actions/getPublicProfile.ts` + `lib/public-profile.ts` (consent set, not opted out, `year < WRAP_YEAR || revealed_at`).
- Personas computed on read from a `YearSummary`: `lib/personas.ts`.
- Writes: `getUserData.ts` (batch upsert, `revalidatePath('/')` on first insert), `revealYear.ts`, `removeMyStats.ts` (delete rows, sticky opt-out).
- Marquee: `app/actions/getMakers.ts` (newest 50 from `makers`), fetched client-side in `WrappedApp.tsx`, rendered in `SignIn.tsx`.
- Bug today: `getMakers` reads `makers`, which also holds opted-out makers and makers without consent. "Remove my stats" does not take you off the marquee. This feature fixes it.
- Shared contract (seeded, not edited here): `lib/leaderboard-position.ts` with `type LeaderboardPosition = { rank: number; total: number }` and `formatLeaderboardPosition(p)` giving `#42 of 1,300 makers`.

## 3. Approach

Fetch the year's rows once, gate and rank them in JS. One SQL query per year, cached. Persona, sort, filter, ranks and rarity are computed per request from `lib/personas.ts`. One source of persona rules; rarity comes from the same pass. Memory scales with rows; fine to roughly 50k rows a year.

Rejected: persona as a SQL `CASE` (rules in two languages, drift), and storing `persona_key` on the row (breaks "persona never stored", needs backfills).

## 4. Design

### Screens

`/leaderboard` redirects to `/leaderboard/{WRAP_YEAR}`. `/leaderboard/[year]` is a server component; sort and persona are `?sort=votes|rank|launches&persona=LEGEND` links (no client JS). Shows the top 100 for the current filter, no pagination. Same visual language as the profile (black, italic uppercase, `#FF6154`, `white/4%` cards).

Phone (below `lg`):
```
PH WRAPPED LEADERBOARD      [2026][2025]
1,300 makers who launched in 2026
Sort: (Votes) (Best day) (Launches)
Persona: (All 1,300) (Legend 4%) (Champion 9%) ...  <- horizontal scroll
 1  (av) Jane Doe        LEGEND     4,210 votes
 2  (av) @bob            CHAMPION   3,880 votes
 ...
[ Wrap your own year -> ]
```
Desktop (`lg`+): left column 240px with title, subline, year tabs, sort and persona list (vertical, with rarity); right column a table: Rank | Maker | Persona | Votes | Best day | Launches. Each maker links to `/@username`.

Page subline: "{n} makers who launched in {year}".

Sign-in page: "Top makers {year}" marquee, top 20 by votes, `@username` links to `/@username` (our page, not PH), plus a "See the leaderboard" link. Uses the current year once it has at least `MIN_MARQUEE_MAKERS` (10) visible rows, else the previous year if it has any, else the current year if it has any; hidden when both are empty.

Links in: the profile identity column gets a "Leaderboard" link. The public page link is the share lane's.

### Data and queries

- No schema change, no migration.
- One shared gate: `isPublicSnapshotVisible` in `lib/public-profile.ts` (not opted out, consent set, `year < currentYear || revealed`). The public page and the leaderboard both call it, so they cannot disagree.
- `getLeaderboardPool(year)`: `wrap_snapshots INNER JOIN makers` for that year, selecting the gate columns plus username, name, avatar and the stat columns. The shared gate runs inside the cached function, so only visible rows are cached. `unstable_cache` with key `['leaderboard-pool']` plus the year argument, tag `leaderboard`, `revalidate: 60`. `use cache` needs Cache Components app-wide; too big a change for this. Persona is computed after the cache read, so a persona rule deploy applies at once even though `unstable_cache` survives deploys.
- `getLeaderboardYears()`: grouped count by (year, opted out, has consent, is revealed), gated in JS with the same predicate, cached the same way. Feeds the year tabs; the current year is always a tab.
- Top makers for the marquee come from the same cached pool (rank by votes, take 20). Replaces `getMakers`.
- Index: none now. If rows pass about 50k a year, add `(year, votes_received DESC)` and move ranking into SQL.
- Pure logic in `lib/leaderboard.ts` (tests first):
  - `rankMakers(entries, sort)`: competition ranking (ties share a rank: 1, 2, 2, 4). votes: votes desc. rank: best daily asc nulls last, then #1 count desc, then votes desc. launches: launches desc, then votes desc. Final tiebreak username asc for stable order; the rank number ignores it.
  - Ranks are computed over the whole year; a persona filter keeps each maker's overall rank.
  - `filterByPersona`, `countPersonas` (rarity), `getLeaderboardPosition(pool, own)`.
- Rarity: chip counts come from `countPersonas`. Percent shown only when the year has at least `MIN_RARITY_SAMPLE` (100) rows; below that, raw counts. Rarity shows on leaderboard persona chips only for now.

### Your position

- Computed in `getUserData` after the save, for each year written in this save: one cached pool read per year, zero PH calls. Own stats come from the live wrap, not the pool, so it works before the row is revealed or the cache refreshes: `rank = 1 + count(others with more votes)`, `total = others + 1`, where others excludes the viewer's username.
- Added to `WrapAccount` as `leaderboardPositions: Record<number, LeaderboardPosition>`. Empty when opted out, truncated, or nothing saved. The share lane reads `account.leaderboardPositions[year]` after merge.
- Lives in `app/actions/leaderboard-data.ts` so `getUserData.ts` stays under the 400 line cap.
- Ranked by votes, matching the card's headline number.
- The card's total can be one higher than the leaderboard page's while the viewer is not yet in the cached pool (reveal pending or cache stale). Accepted by design.

### Cache invalidation and privacy

- `removeMyStats`: `updateTag('leaderboard')` (immediate, read-your-own-writes). A removed maker is gone from the board, marquee and pool on the next request.
- `getUserData` (replacing the `revalidatePath('/')` on first insert) and `revealYear`: `revalidateTag('leaderboard', 'max')`. Up to 60s stale is fine for new entries.
- Every row shown passes the public page gates, so every row's link has a working `/@username`. No private data (supported products, hunted) is read.
- Unrevealed current-year rows never appear to others; the viewer's own position counts themselves regardless.

### PH API cost

Zero extra calls.

### Edge cases

- Year with no visible rows: "No one has wrapped {year} yet. Be the first." plus CTA.
- Year outside `2013..WRAP_YEAR` or not a 4 digit integer: 404.
- Unknown sort or persona param: falls back to votes / all.
- Persona filter with zero matches: empty state with "Show all".
- Rising Star never appears (rows only exist for years with launches); personas with zero makers get no chip.
- Null best day sorts last on "Best day" and shows "-".
- Truncated wrap: no row written, no position.
- Maker who wrapped before consent existed: not on the board until they sign in again (same as public page).
- Username case: join is exact, as both columns come from PH; matches `getPublicProfile`.

## 5. Files (leaderboard lane)

New: `lib/leaderboard.ts` (+ test), `app/actions/leaderboard-data.ts`, `app/leaderboard/page.tsx`, `app/leaderboard/[year]/page.tsx`, `components/Leaderboard.tsx`, `components/LeaderboardRow.tsx`, `components/LeaderboardFilters.tsx`.

Changed: `lib/public-profile.ts` (shared gate), `app/actions/getUserData.ts`, `lib/ph-response.ts` (`WrapAccount`), `app/actions/removeMyStats.ts`, `app/actions/revealYear.ts`, `app/page.tsx`, `components/WrappedApp.tsx` (marquee data only), `components/SignIn.tsx`, `components/UserMarquee.tsx`, `lib/marquee.ts`, `components/ProfileIdentity.tsx`. Deleted: `app/actions/getMakers.ts`.

Not touched (share lane): `FinalCard.tsx`, `WrapSlides.tsx`, `PublicProfile.tsx`, `ShareButton.tsx`, `lib/share*.ts`, `app/layout.tsx`, `app/u/**`.

Merge order: leaderboard first, then share.
