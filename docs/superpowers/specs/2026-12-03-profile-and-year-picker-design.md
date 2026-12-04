# Profile page, year picker, public page and persona rebuild: design

Date: 2026-12-03. Branch `feat/profile` (off `2026`). Covers `features.md` item 4 (year selector, profile page, persona rebalance) and pulls in two pieces of the engineering track and item 5: a public wrapped page per maker and a per-maker link preview image.

## Why

- Launch feedback asked for Wrapped to become a yearly ritual ("Will it also work for 2026?"). Today it is a one-off: sign in, watch one year's story, done.
- The maker wants a home after sign-in: your profile, a card per year, "Wrap your 2026" for this year and "Replay" for past years.
- People share the persona more than any stat. A public page per maker, with a good link preview, turns every share into a way in for new makers.
- The current persona rules read private upvotes (Community Pillar) and all-time hunted counts, so a persona cannot be shown publicly or computed per year. They have to be rebuilt on public, per-year launch data.

## Goals

1. **Private profile** after sign-in, replacing the "Start The Reel" screen (`components/Landing.tsx`).
2. **Story for any year.** "Replay 2025" plays the full story, final card and PNG for 2025.
3. **Persona rebuilt**: 12 personas from per-year public launch numbers only, the same everywhere (story, profile, public page, link preview).
4. **Public page** at `/@username`, built only from saved stats, with a per-maker link preview image.
5. **Real Product Hunt identity**: profile photo, name and headline from the PH API, and each year's best launch logo.
6. Works on phones and laptops (same targets as the responsive work: 320x568 up to 1440x900).

## Non-goals

- The leaderboard page, "your position", and persona rarity (items 7, M3).
- A year-over-year line such as "+3 launches vs 2025" (item 4, later). The cards sit side by side, which is enough for now.
- Goals for next year (M2), keyboard navigation (item 9), share buttons beyond "Share this page" (item 5).
- Followers, cover image, website or bio from PH. Only name, headline and photo.
- Editing anything about your profile.

## Anti-goals (a failure even if it works)

- Anything derived from private upvotes (`votedPosts`) or all-time hunted counts showing on the public page or in the link preview.
- A maker who pressed "Remove my stats" still having a public page, or a link preview that still renders their stats.
- Extra Product Hunt API calls when switching years on the profile. The PH budget is about 62 wraps per 15 minutes; switching years must cost zero calls.
- Scraping producthunt.com. Only the official API.
- A username coming from the client deciding whose rows get written or deleted.

## Constraints

- Next.js 16.5 App Router, React 19.3, Tailwind 4 tokens in `app/globals.css`, framer-motion 14, Drizzle 0.45 on Neon (neon-http), Bun. Read `node_modules/next/dist/docs/` for any Next API used (routing, rewrites, `opengraph-image`, `ImageResponse`).
- Maker hooks: tests first (a test file must change before source), 400-line file cap, typecheck on stop. Code style: no comments, no `any`, no `console.log`, `cn()` for classNames, named constants, never swallow errors, no em dashes.
- `components/WrappedApp.tsx` is 311 lines. Its state moves into a hook before new screens are added.
- Prod Neon (`green-fire-69272748`) has no Drizzle migrations table. The new migration is applied by hand, like 0004. Show the SQL and get the maker's go before running it.
- Same visual language as today: black, heavy italic uppercase type, PH orange `#FF6154`, `rounded-[22px]`-ish cards on `white/4%` with `white/8%` borders.

## Approaches considered

1. **Profile inside the current app at `/`, public page as its own server route (chosen).** The one sign-in fetch already returns every launch across all years, so the profile and any year's story are computed from it with no extra calls. The public page reads saved rows from the DB. Both render the same year card component.
2. Separate routes for everything (`/me`, `/me/2025`). Real URLs and back-button support, but every navigation refetches from PH (about 100 points per launch page) unless a cache is added. Rejected for API cost and restructuring.
3. Private profile also reads saved rows. One data path, but the current year needs live data anyway, and makers with removed stats or no launches would see an empty profile. Rejected.

## Design

### Data the app already has

- `getUserData()` returns `WrapData { profile, launches, isTruncated }`. `launches` covers every year.
- `getYearStats(launches, year)` returns `YearStats` (launch count, upvotes, comments, #1 finishes, best daily and yearly rank, best launch).
- `wrap_snapshots` holds one row per `(username, year)`; today only `WRAP_YEAR` is written.

### Shared year summary

One plain type feeds the year card, the persona and the link preview, whether it came from live stats or from a saved row:

`YearSummary = { year, launches, upvotes, comments, numberOneCount, bestDailyRank, bestYearlyRank, bestLaunchThumbnailUrl }`

Two mapping functions: from `YearStats` (private profile, story) and from a snapshot row (public page, link preview).

### Personas (rebuilt)

Input is a `YearSummary`. Checked top to bottom, first match wins. Thresholds are named constants in one file and are first guesses, to be tuned after launch.

| # | Key | Name | Rule (that year only) | Card line |
|---|---|---|---|---|
| 1 | LEGEND | The Industry Legend | best yearly rank under 100, or 2 or more #1 finishes | You define Product Hunt. |
| 2 | GLOBAL | The Global Contender | best yearly rank under 1000 | Top 1000 of the whole year. Elite company. |
| 3 | CHAMPION | The Day One Champion | 1 #1 daily finish | You took the top spot. The day was yours. |
| 4 | PODIUM | The Podium Finisher | best daily rank 2 or 3 | So close to gold you could taste it. |
| 5 | SHARPSHOOTER | The Sharpshooter | exactly 1 launch and best daily rank 4 to 10 | One shot, one hit. |
| 6 | TOP_TEN | The Top 10 Regular | best daily rank 4 to 10 | The front page knows your name. |
| 7 | BLITZSCALER | The Blitzscaler | more than 500 upvotes | You ship fast and scale hard. |
| 8 | SERIAL | The Serial Maker | 3 or more launches | You don't launch once. You iterate. |
| 9 | CONVERSATION | The Conversation Starter | 100 or more comments | Your launches get people talking. |
| 10 | STEADY | The Steady Shipper | 2 launches | Two launches, zero excuses. |
| 11 | ARCHITECT | The Growth Architect | 1 launch | Every launch is a lesson in execution. |
| 12 | RISING | The Rising Star | no launches that year | {year} was the warm-up. |

- Community Pillar and Apex Hunter are removed (private upvotes, all-time hunted).
- Null ranks never match a rank rule.
- **Persona is never stored.** It is computed from the summary wherever it is shown, so a rule change updates every page and no backfill script is needed. This replaces the "persona backfill script" item in `features.md`.
- The story's narrative line (`NARRATIVES`) takes the year as input instead of `WRAP_YEAR`.
- Replaying 2025 uses the new rules, so some makers see a different persona than they got in 2025. Accepted by the maker.

### Story for any year

- `WrappedApp` holds a `selectedYear`. Every place that reads `WRAP_YEAR` for story content takes the selected year instead: slides (`WrapSlides`), final card label and PNG file name (`FinalCard`), loading text, persona copy.
- `WRAP_YEAR` stays as "the current year": the default selection, the year whose card is the call to action, and the disclosure copy.
- Account age, products supported and products hunted stay all-time and keep their "all time" labels.
- "Start Over" on the final card returns to the profile. "Remove my stats" stays on the final card and is also on the profile.

### Private profile

- Shown after `getUserData()` succeeds, where `Landing` is today. `Landing.tsx` is removed.
- **Years shown:** every year with at least one launch, plus `WRAP_YEAR` always. Newest first.
- **Identity:** PH profile photo, name, @username, headline, "View on Product Hunt" link (`https://www.producthunt.com/@username`), the public page link, Sign out, Remove my stats.
- **Phone (below `lg`, 1024 px): year tabs, one big card** (mockup B). Pill tabs pick the year.
- **Laptop and desktop (`lg` and up): stacked cards** (mockup A). Profile column on the left (240 px), current year as a wide card on top, past years in a 2-column grid below.
- **Current-year card before wrapping:** shows launches so far, hides upvotes, best day and persona as "?", button "Wrap your {year} →". After the maker reaches the final card in this session, it shows full stats. The tease lifts for good once `revealed_at` is set for that year: later visits show full stats, the persona and "Replay {year}", matching the public page.
- **Past-year card:** year, best launch logo, persona and its line, launches, upvotes, best day (phone tab card shows all six stats), "Replay {year}".
- Mockups: `.superpowers/brainstorm/5061-1796282984/content/profile-layout.html` (phone) and `profile-desktop.html` (desktop).

### Saved stats

- Each successful wrap upserts a row for **every year with at least one launch**, not only `WRAP_YEAR`, with the same rules as today: skip when truncated, when opted out, or with zero launches.
- New columns on `wrap_snapshots`: `name text`, `headline text`, `best_launch_thumbnail_url text` (all nullable). Name and headline are the maker's current values, written on every row on each wrap.
- Migration `0005` adds the columns. Applied by hand to prod after the maker approves the SQL.
- PH query: add `headline` to the viewer user and `thumbnail { url }` to each launch node. Re-measure the query's complexity points per page before and after, and report the change.
- "Remove my stats" is unchanged: deletes every year's rows and sets the sticky opt-out.

### Public page

- URL `/@username`, served by a rewrite in `next.config.ts` to an internal route (folder names cannot start with `@` in the App Router). Lookup is case-insensitive.
- Server-rendered from `wrap_snapshots` only. No PH call, no session needed.
- Not found (no rows, or opted out): a "not wrapped yet" page with "Wrap your own year →". HTTP 404.
- Same layouts as the private profile (tabs below `lg`, stacked above), with: PH photo, name, @username, headline, "Wrapped N years", "View on Product Hunt", "Wrap your own year →" (to `/`), "Share this page" (Web Share API, copy link fallback). No Replay or Wrap buttons.
- Every year card shows persona, line and the six stats.
- Always fresh: rendering is dynamic, so a removal takes effect on the next request.
- Mockup: `.superpowers/brainstorm/5061-1796282984/content/public-page.html`.

### Link preview

- One image per maker for the public page (1200x630), generated on request with `next/og`: photo, @username, latest year's persona, launches, upvotes, best day, PH Wrapped mark.
- Page metadata: title "@username's Product Hunt Wrapped", description with the latest persona.
- Not found makers get the site's default image.

### Disclosure copy

`getStatsDisclosure(year)` changes to say the stats appear on the maker's public page and the leaderboard, and can be removed anytime.

### Tests (tests first)

- Persona: every rule at and just past its boundary, order (a #1 finisher with 600 upvotes is CHAMPION), null ranks, zero launches.
- Year list: years with launches plus current year, newest first, no duplicates.
- `YearSummary` mapping from `YearStats` and from a snapshot row.
- Snapshot rows for all years: multi-year input gives one row per year with launches, none for empty years, none when opted out or truncated.
- Public page data: found, not found, opted out, case-insensitive username.
- Manual: measure layouts at the six target sizes in the iframe setup, check the link preview renders for a real row.

## Decisions from the builder check (approved by the maker)

1. **No spoilers on the public page.** Snapshots are written at sign-in, before the story plays. A new nullable `revealed_at timestamptz` column on `wrap_snapshots` is set when the maker reaches the final card for that year, via a server action that gets the username from PH with the session token (`VIEWER_USERNAME_QUERY`), never from the client. The public page and link preview show a row only when `year < WRAP_YEAR` or `revealed_at` is set. If no row is visible, the page is "not wrapped yet".
2. **Consent for public pages.** The old disclosure only mentioned the leaderboard. A new nullable `public_consent_at timestamptz` column on `makers` is set on every successful wrap under the new disclosure copy. The public page requires it. Makers who wrapped before this change get a public page only after they sign in again.
3. **API cost ceiling.** Measure `WRAP_QUERY` complexity per page before and after adding `headline` and `thumbnail { url }`. If the per-page cost rises more than 10%, keep the launch query as it is and fetch thumbnails in one extra small query per wrap, only for each year's best launch (aliased `post(id:)` lookups). `headline` stays in the main query either way.
4. **Makers without a public page.**
   - `getUserData` also returns whether the maker has opted out and whether a public page is available (consent set, not opted out, at least one row).
   - The profile hides the public link when no page is available.
   - "Remove my stats" shows "Removed" and is disabled once opted out (opt-out stays permanent).
   - A non-truncated wrap deletes that maker's rows for years that no longer have launches.

Migration `0005` therefore adds: `wrap_snapshots.name`, `wrap_snapshots.headline`, `wrap_snapshots.best_launch_thumbnail_url`, `wrap_snapshots.revealed_at`, `makers.public_consent_at`. All nullable.

## Calls made by Claude

- `lg` (1024 px) is the phone/desktop switch.
- Current-year card reveals full stats only after the story is finished in this session.
- Name, headline and thumbnail live on each snapshot row rather than on `makers`.
- Public page renders dynamically (no caching) so removal is immediate.
- Persona computed on read, never stored.
- Persona thresholds above are first guesses.

## Left to the builder

- Hook and component split of `WrappedApp` to stay under 400 lines.
- Internal route name behind the `/@username` rewrite.
- Exact Tailwind classes, as long as they match the mockups and stay within the existing tokens.
- How the link preview loads the avatar and font.
