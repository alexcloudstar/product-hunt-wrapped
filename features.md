# Product Hunt Wrapped: 2026 Improvements

Merges two sources:

- **(feedback x.y)**: launch comments, numbered as in `LAUNCH_FEEDBACK.md`.
- **(audit)**: code audit of the 2025 codebase (built Dec 23-30, 2025, ~1,900 lines across 43 files).

Target: launch late December 2026 (the 2025 edition launched 2025-12-27). Everything below is in scope.

## Status (2026-12-02)

All work lands on the `2026` branch. `main` (live) is untouched until 2026 ships.

Merged into `2026`:

- PR #3: Sign in with Product Hunt (OAuth), developer token removed, marquee capped at 50 and slowed down.
- PR #4: Bun, every dependency upgraded and pinned (Next 16.5, React 19.3, TS 6, Tailwind 4.3, Drizzle 0.45).
- PR #5: Year-correct stats (item 3) and saved wrap snapshots (`wrap_snapshots` table, live in prod Neon), "Remove my stats".
- PR #6: Mobile and short laptop windows (item 2): fluid sizes, `dvh`, swipe, 44 px tap targets, compact final-card buttons.

Next up: **profile page plus year picker (item 4)**. Needs a design plan first.

Open before launch:

- [ ] Test on a real iPhone (Safari) and Android (Chrome), including the OAuth redirect when the PH app is installed.
- [ ] Look at the compact final-card buttons in the browser (not checked visually yet).
- [ ] Test "Remove my stats" on a real account, then wrap again and confirm no row comes back.
- [ ] PH API capacity: one wrap costs about 100 points per launch page; the limit is 6,250 points per 15 minutes per app, so about 62 wraps per 15 minutes. Email `hello@producthunt.com` for a higher limit before launch.
- [ ] Next.js security release due Dec 15: bump `next` on `2026`.
- [ ] Prod DB has no Drizzle migrations table (built with push, 0004 applied by hand). Baseline it before the next schema change.
- [ ] Decide whether to commit `AGENTS.md` (written by `next dev`).
- [ ] Persona backfill script for stored snapshots, once personas are rebalanced (item 4).

## How priorities are set

User feedback drives the ranking. Priority follows how strongly people asked for something: how many commenters raised it, how many upvotes, and whether the maker agreed to it.

- **P0**: The most-raised pain points: login, mobile, wrong-year data.
- **P1**: Features users or the maker explicitly asked for, with a clear path to build.
- **P2**: Features users asked for that are bigger in scope or need a product decision first.
- **P3**: Asked for, but blocked by the PH API or terms.

Audit findings that no user asked for live in the **Engineering track** at the end. Some are prerequisites for a feedback item and are listed under it.

## How the app works today

### Wrapped flow

1. The user pastes their own Product Hunt developer token, not a username (`components/UserInput.tsx`). The page also shows a "Recently Wrapped" marquee and a `/roadmap` link.
2. `app/page.tsx` (410 lines) holds all state and every slide. It sends the token to the server action `getUserData` (`app/actions/getUserData.ts`).
3. `getUserData` makes one call to the PH GraphQL API (`viewer { user { ... } }`), inserts the username into the `makers` table and returns the raw JSON.
4. All stats are computed in the browser in `page.tsx`:
   - products launched
   - account age
   - products upvoted
   - products hunted
   - up to 3 product launches
   - best yearly rank
   - total votes received
   - persona, picked by 8 ordered rules in `selectPersona`
5. Slides advance by tapping the right half of the screen and go back with the left half. A fake "analyzing" screen runs before the persona reveal, and the last slide is `FinalCard`.
6. `FinalCard` is exported as a PNG through `html-to-image`. Download is the only sharing option.

### Roadmap

- `/roadmap` lets anyone submit feature suggestions and upvote them. There is no auth.
- Two server actions (`app/actions/submit-suggestion.ts`, `app/actions/add-upvote.ts`) write to Neon Postgres through Drizzle (`neon-http` driver).
- Tables: `makers`, `suggestions`, `upvotes` (`db/schema.ts`).

### Infra

- Hosted on Vercel, with Vercel Analytics.
- The only env var is `DATABASE_URL`. `db/index.ts` throws at import time if it is missing.
- There are no tests, no CI, no `.env.example`, no Prettier and no typecheck script.

## P0: Most-raised pain points

### 1. Sign in with Product Hunt (feedback 1.1, 1.2, 1.3)

This was the dominant theme at launch:

- Three commenters raised it.
- "Complicated and doubty as f" was the most-upvoted critical comment, with 5 upvotes.
- The maker agreed to move to OAuth.

Tasks:

- [x] **OAuth login.**
  - Use the PH API v2 OAuth authorization code flow (`https://api.producthunt.com/v2/oauth/authorize` then `/v2/oauth/token`).
  - Request the `public private` scope. Per the docs, `private` is what grants access on behalf of the user.
  - Use a confidential (server-side) client with `client_secret`, plus PKCE (S256), which PH supports for confidential clients too. Send a `state` param to protect against CSRF.
  - Keep the access token in an httpOnly session cookie only, never in the DB, so "not stored" stays true.
  - Needs a registered PH OAuth app, a redirect URI per environment, and `PH_CLIENT_ID` / `PH_CLIENT_SECRET` env vars.
- [x] **Remove the developer-token flow entirely.** (decision) Delete:
  - the token input
  - the help modal
  - the tutorial video
  - the "copy redirect URL" step in `UserInput.tsx`
- [x] **Trust copy on the login screen.**
  - Say exactly what access is granted and what data is read.
  - State that nothing is stored except the public username.
  - Link to the open-source repo as proof.
- [x] **Fix the README privacy claim.** (audit) Lines 17-18 say the token is "never sent to any server" and calls are "Client-Side Only". The token actually goes through a server action. Rewrite it to match the OAuth flow.

### 2. Works on mobile (feedback 1.1)

A user deferred trying it because the token was hard to get on a phone. OAuth fixes login on mobile; the rest of the flow has to hold up too.

- [x] **Use `dvh` instead of `h-screen`.** iOS toolbars currently cut off the bottom.
- [x] **Fix `text-9xl`/`text-8xl` overflow** when numbers are large.
- [x] **Swipe navigation.** Today navigation is half-screen taps only. Also check tap target sizes.
- [ ] **Test the OAuth redirect on iOS Safari and Android Chrome**, including the case where the PH app intercepts the link.

### 3. Stats only from the selected year (feedback 2)

A user saw launches from earlier years in their 2025 wrap.

- [x] **Filter by date.** `madePosts` in `getUserData.ts` has no date filter. Filter launches, votes received and ranks by `featuredAt`/`createdAt`.
- [x] **Read every page of results.** (audit, prerequisite) No `first`/`after` args are passed, so each connection stops at PH's default page of about 20 nodes. The year filter is wrong without this.
- [ ] **"Products supported" counts launches from that year, not votes cast that year.** (audit, checked against the API docs)
  - `User.votedPosts` returns `Post` nodes, which carry no vote timestamp, and the connection takes only pagination args.
  - `Vote.createdAt` does exist, but only through `Post.votes(createdAfter, createdBefore)`. Finding the user's own vote that way means paging through every vote on every post they upvoted, which isn't feasible.
  - Instead, page through `votedPosts` and count the posts whose `featuredAt` falls in the selected year. Most votes happen on launch day, so this is a close proxy.
  - Label it honestly, e.g. "You supported 214 products that launched in 2026".
  - **Deferred (PR #5):** paging every upvoted post costs about 11k points for a heavy voter, nearly twice the app's 15-minute budget. The slide shows the all-time count, labeled "all time". Same for "products hunted".
- [x] **Trim the query.** (audit, prerequisite) It fetches every co-maker's own `madePosts` for each product, and none of it is displayed. Reading every page multiplies that cost against PH's API quota.
- [ ] **Show which products were counted**, so users can sanity check the totals.
- [x] **Pick one definition of "best product".** (audit)
  - The final card uses the lowest `dailyRank`, and the rank slide uses the lowest `yearlyRank`. Their "Global Rank" values can disagree.
  - Sort product slides instead of taking `nodes.slice(0, 3)` in API order.
- [x] **Handle null ranks and dates in `ProductDetail.tsx:23,36`.** (audit) The slide renders `#null` for a missing rank, and crashes on `scheduledAt.slice` when `scheduledAt` is null.
- [x] **Check GraphQL `errors`.** (audit) PH returns HTTP 200 with `data: null` on errors. `getUserData.ts:207` reads the username before checking anything, so the action throws a TypeError.
- [x] **Don't let the DB write break the wrap.** (audit) The makers check-then-insert at `getUserData.ts:207` has no try/catch. A DB error or a concurrent unique violation hides valid PH data and shows "Invalid token". Use `onConflictDoNothing`.

## P1: Requested features

### 4. Year selector and year-over-year (feedback 4.1)

Two commenters asked for this: "Will it also work for 2026?" and how it becomes a yearly ritual. The maker is already planning it.

- [ ] **Year selector (2025, 2026, and later)** instead of a one-off page.
- [ ] **Profile page after login.** (maker idea) This is the year selector's home.
  - After login, land on a profile instead of the "Start The Reel" screen (`components/Landing.tsx`).
  - Show the maker (avatar, name, @username) and a card per year:
    - Past years (2025) show that year's stats (launches, upvotes received, comments, best daily rank, #1 finishes), plus a "Replay 2025" button.
    - The current year shows a "Wrap your 2026" button that starts that year's story.
  - "Start Over" on the final card returns to the profile.
  - Item 3 is done: `getYearStats(launches, year)` gives any year's numbers from one paginated fetch, and every wrap saves a `wrap_snapshots` row per year.
  - "Products supported" stays all-time on the profile until item 3's `votedPosts` paging is affordable against the PH rate limit.
  - Later, the saved snapshots (item 7) can show past years without refetching, and feed the year-over-year line below.
- [x] **A single `YEAR` constant / parameter.** (audit, prerequisite)
  - Replace the about 23 hardcoded "2025" strings in:
    - `app/layout.tsx`
    - `app/page.tsx`
    - `FinalCard.tsx`
    - `Landing.tsx`
    - `SupportedProducts.tsx`
    - `UserMarquee.tsx`
    - `UserInput.tsx`
  - Update the PH badge URL and `post_id` 1054380 once the 2026 launch exists.
  - Done as `WRAP_YEAR` in `lib/year.ts`. Still on "2025" on purpose: the PH badge, `app/layout.tsx` metadata and `Roadmap.tsx` copy (SEO and copy pass before launch).
- [ ] **Year-over-year comparison view**, e.g. "+3 launches, 2x votes vs 2025". Compute both years from the same paginated fetch.
- [ ] **Rebalance personas for single-year data.** (audit) The thresholds in `selectPersona` assume all-time totals.
- [x] **Split `app/page.tsx`.** (audit, prerequisite)
  - Move persona, stat and year logic into `lib/`.
  - Move inline slides into components.
  - Remove the IIFEs in the JSX.
  - Compute totals once.
- [x] **Tests for year filtering, stats and persona selection.** (audit, prerequisite)

### 5. Persona-first sharing (feedback 4.5)

The maker noticed the stats got the clicks but the persona was what people shared. The launch post also asked users to "drop your Persona and Global Rank in the comments".

- [ ] **Share card designed around the persona** plus global rank.
- [ ] **Social share buttons.** (maker idea)
  - Web Share API on mobile, with the PNG attached where the browser supports files.
  - X, LinkedIn and Threads intents with prefilled text plus a link back to the app.
- [ ] **"Copy my result" text**, e.g. "I'm a Blitzscaler, global rank #123", for pasting into PH comments.
- [ ] **Per-user OG image** for shared links. (audit)
- [ ] **Fix share metadata.** (audit, prerequisite)
  - The Twitter image points to `/og-image.png`, which doesn't exist (only `og-image.jpg` does).
  - The OG `url` points to the GitHub repo.
  - `metadataBase` is missing.
- [ ] **Show export failures to the user.** (audit)
  - `FinalCard` only calls `console.error`.
  - Add `alt` to the avatar.
  - Check that `crossOrigin='anonymous'` doesn't break the export.

### 6. Discoverable controls (feedback 3)

A user couldn't find the roadmap submit button, which was a small "+".

- [ ] **Audit icon-only and low-contrast controls across the app.**
  - Add visible labels where needed.
  - Add `aria-label` to icon-only buttons.
  - Add a `<label>` for the input.

### 7. Leaderboard (maker idea)

The PH API redacts other users' fields (see item 11), so the app can't build a maker leaderboard from PH data alone. It has to come from snapshots of makers who wrap with the app.

- [x] **"Save my wrap" on by default.** (decision) Store a stats snapshot, never the token. The snapshot holds:
  - username
  - avatar
  - year
  - persona
  - launches
  - votes received
  - best rank

  Leave out "products supported". It comes from the user's private votes, not their public launches.

  Shipped in PR #5 without persona (maker decision): today's persona reads private upvotes. Rows also hold comments, #1 finishes and best daily and yearly ranks. Persona gets backfilled by script after the rebalance.
- [x] **Disclose it on the login screen**, e.g. "Your stats get added to the 2026 leaderboard. Your login is never stored."
- [x] **One-tap "Remove me from the leaderboard" on the final card.** It must delete the row, not hide it.
  - Shipped as "Remove my stats": deletes every year's rows and sets `makers.leaderboard_opt_out`, so later wraps don't write a new row. The username comes from PH, never from the client.
- [ ] **Leaderboard page for each year.** Rank makers by votes received, best rank, and launches, with filters by persona.
- [ ] **Show the user's own position** on the final card ("#42 of 1,300 wrapped makers").
- [ ] **Replace the "Recently Wrapped" marquee** with the leaderboard's top makers. This also fixes the unbounded `getMakers` query.
- [ ] The same snapshots power year-over-year (item 4) for returning makers, and the public wrapped page (Engineering track).

## P2: Requested, bigger scope

### 8. Streak tracking and stats hub (feedback 4.2)

Asked for by one commenter. The maker agreed to add it to the roadmap.

- [ ] **Decide the privacy model first.**
  - Year-round tracking needs stored OAuth tokens, persistent accounts and scheduled syncs.
  - That breaks "nothing stored", so it has to be opt-in with clear copy.
  - Check whether PH OAuth issues refresh tokens or long-lived access tokens. The docs don't say.
- [ ] **Token storage is opt-in only, never default.** A stored token grants access to the user's account, unlike the stats snapshot in item 7.
- [ ] **Recommendation: measure demand before building.**
  - Add a "Track my stats all year" button on the final card that only records interest, with no token stored yet.
  - If enough makers click it, build the hub and ask those makers to reconnect with token storage enabled.
- [ ] **PH API terms:** "must not be used for commercial purposes" without contacting `hello@producthunt.com`. A paid hub tier would need their approval.
- [ ] **Stats hub:** metrics, launch history and goals over time.
- [ ] **Streak tracking:** posting, launching and voting streaks.

### 9. TV / full-screen mode (feedback 4.3)

- [ ] **Full-screen story with auto-advance.** Use the Fullscreen API, auto-advance, and a timed progress bar.
- [ ] **Keyboard navigation**: arrow keys, Esc, clickable progress segments. The same work also helps desktop and accessibility.

### 10. Live widget (feedback 4.4)

- [ ] **Real-time stats widget.** Depends on the stats hub (item 8) for stored data and syncs.

## P3: Requested, blocked

### 11. Username-only lookup (feedback 1.3)

- [ ] **Blocked by the PH API.**
  - The `User` docs say "Most fields are only available for the currently-accessing user, otherwise they are redacted to protect users' privacy." Looking someone up by username returns redacted data.
  - A browser agent or scraper would likely violate PH terms.
  - OAuth (item 1) removes the friction that motivated this request: one click, no key to paste.
  - Unverified lead: PH now has an MCP server "with no API key" (`https://www.producthunt.com/mcp/install`). Check whether it exposes per-user activity and whether a web app may use it.

## New mechanics (brainstormed from the comments)

Each one has its own priority tag. M1-M3 are P1 because they make the wrap a yearly ritual and make the persona worth sharing. M4-M6 are P2.

### Make it a yearly ritual (feedback 4.1: Samuel's "beyond a novelty", Nika's "will it work for 2026?")

- [ ] **M1. Persona evolution.** (P1)
  - Example: "2025: Architect → 2026: Blitzscaler".
  - Both years come from the same paginated fetch, since launches carry `featuredAt`. That makes it work for first-time users too, not only returning ones.
  - People share the persona most, and the change gives them a story to post.
  - Depends on items 3 and 4, and on the persona rebalance.
- [ ] **M2. Goal for next year.** (P1)
  - The final slide asks "How many launches in 2027?" Store the answer with the snapshot (item 7).
  - Next year's wrap opens with "You said 3. You did 2."
  - This covers the goals part of feedback 4.2 without building the stats hub.
  - It needs a `goal` field in the snapshot schema.

### Make it competitive and shareable (feedback 4.5: persona is what people share; launch post asked for "your Persona and Global Rank")

- [ ] **M3. Persona rarity.** (P1)
  - Example: "Only 4% of makers are Legends".
  - Calculated per year from the saved snapshots (item 7).
  - Hide the percentage until there are enough snapshots for it to mean something, so early users don't see "100% of makers are Newbies".
- [ ] **M4. Compare with a friend.** (P2)
  - A maker shares a compare link, the friend logs in and wraps, and both get a side-by-side card.
  - Every share brings in a new user.
  - Depends on snapshots for both makers (item 7). A friend who has removed themselves from the leaderboard can't be compared.

### New slides from data the app doesn't use yet

- [ ] **M5. Your niche.** (P2)
  - Top topics as a maker ("you build AI tools") and as a supporter ("you upvote dev tools").
  - Adds `topics` to each post in the query. Requesting it on every `votedPosts` page adds a lot of API complexity, so measure that against the rate limits before shipping the supporter half.
- [ ] **M6. Launch rhythm.** (P2)
  - Examples: "You launched in 4 different months" or "Your longest launch streak was 3 weeks".
  - Computed from `featuredAt` on the year's launches, with no extra fetch and nothing stored.
  - A light version of the streaks idea from feedback 4.2.

## Engineering track (audit only, no user request)

### Before launch

Launch traffic brings spam and load.

- [ ] **Rate limit or bot-protect `addUpvote` and `submitSuggestion`.**
  - Both can be called directly any number of times.
  - The only duplicate guard is `localStorage`.
  - With OAuth, tie each vote to a PH user.
- [ ] **Validate suggestions.**
  - Add a max length; over 255 chars currently hits a raw DB error.
  - Validate `suggestionId` as a UUID.
  - Surface `result.error`; the client ignores it today.
- [ ] **Fix the `upvotes` schema drift.**
  - The Drizzle snapshot says `upvotes.id` is a PK with `gen_random_uuid()`, but no migration creates it. Add one.
  - Remove the `crypto` import from `next/dist/compiled/@edge-runtime/primitives` (`add-upvote.ts:6`).
- [ ] **Lock down `getMakers`.**
  - [x] It returns the whole `makers` table. Limit it and order by `created_at`. (Now the newest 50, username only.)
  - [ ] Handle the empty marquee state.
- [ ] **Clear the analysis timers.**
  - The timers in `page.tsx:112-123` are never cleared, so tapping or resetting during analysis can jump `step` later.
  - `onReset` should also clear `API_DATA`.
- [ ] **Add a `typecheck` script and `.env.example`.** The README wrongly calls `DATABASE_URL` "optional". (`.env.example` exists now; the `typecheck` script doesn't.)
- [ ] **Accessibility basics.**
  - The story container is a clickable `div`; give it proper semantics.
  - The help modal needs a focus trap and Esc to close.
  - Drop the page-wide `select-none`.

### Anytime

- [ ] **Code style cleanup.**
  - Add a `cn()` helper and replace the 7 template-literal `className`s:
    - `layout.tsx:63`
    - `Roadmap.tsx:134,208`
    - `UserInput.tsx:108,202`
    - `SupportedProducts.tsx:61`
    - `UserMarquee.tsx:23`
  - Remove the 5 `console.error` calls.
  - Remove the inline style at `Roadmap.tsx:71`.
  - Replace magic numbers with named constants (persona thresholds, the 999 fallback, animation timings).
- [ ] **Theme and fonts.**
  - Make PH orange `#FF6154` (hardcoded in about 30 places) a Tailwind token.
  - Load Sora once; it currently loads via both `next/font` and a CSS `@import`.
  - Fix `--font-sans` pointing at the undefined `--font-geist-sans`.
- [ ] **Delete dead code.**
  - `ProductHuntBadge.tsx` is unused.
  - The `--background` vars are unused.
  - Remove the "john doe" fallbacks.
  - Remove the `@` prefix on the token field.
  - Fix the `&amp;` in `next/image` src strings.
  - ~~Remove the unused `tsx` dependency.~~ Now used: `bun run test` runs `tsx --test`.
- [ ] **Roadmap performance.**
  - Use a `count()` aggregate instead of loading every upvote row.
  - Add an index on `upvotes.suggestion_id`.
  - Paginate suggestions.
- [ ] **CI:** lint, typecheck, tests and build on every PR.
- [ ] **Pin dependency versions and add error monitoring.** (Versions pinned in PR #4; monitoring still missing.)
- [x] **Fix the redirect URL mismatch.** `UserInput.tsx:37` copies `product-hunt-wrapped.vercel.app`, but `:251` shows `product-hunt-wrap.vercel.app`. (Gone: `UserInput.tsx` was deleted with the token flow.)
- [ ] **Make the persona narrative persona-aware.** It's currently picked by `username.length % 8`.
- [ ] **Shareable public wrapped page per user.** Reuses the leaderboard snapshot (item 7). Removing yourself from the leaderboard removes this page too.

## Non-code actions

- [ ] **Recover the missing feedback.** (feedback 5) Look for `@malekmoumtaz`'s deleted or hidden comment in PH notifications or email from 2025-12-27.
- [x] **Register the PH OAuth app.** Item 1 can't be tested without it.

## Decisions

- **Developer token:** drop it. OAuth only (item 1).
- **Votes given:** no vote timestamp is reachable per user, so count the supported products that launched in the selected year, and label it that way (item 3).
- **Username-only lookup:** blocked. The API redacts fields for any user other than the logged-in viewer (item 11).
- **Save my wrap:** on by default. Only a stats snapshot is stored, never the token. It's disclosed at login, and a one-tap remove deletes the row (item 7).
- **Stats hub:** decided by Claude at the maker's request.
  - Token storage is opt-in only.
  - Gauge demand with a "Track my stats all year" interest button first.
  - Build the hub only if enough makers click it (item 8).
