# Persona-first sharing (features.md item 5)

Date: 2026-12-03. Branch: `feat/share` off `2026`. Status: approved with the maker decisions of 2026-12-03 applied.

## 1. What and why

Launch feedback 4.5: the stats got the clicks, the persona got shared, and the launch post asked people to "drop your Persona and Global Rank in the comments". Today the only share path is a PNG download that fails silently. Goal: one tap from the final card to X, LinkedIn, Threads, a PH comment or the phone share sheet, with the persona as the headline and a link back to `/@username`.

## 2. What exists today

- `components/FinalCard.tsx` card body is stat-first (`totalVotes` is the hero, persona is a small row). `toPng` export logs errors with `console.error` only, the user sees nothing.
- "Global Rank" on the card reads `stats.bestLaunch?.yearlyRank`, the PH yearly rank of the best daily launch. Replaced by the leaderboard position (see decisions).
- `components/ShareButton.tsx`: Web Share (text + url) with a copy-link fallback, public page only. `lib/share-message.ts` holds the status message state.
- `lib/share.ts`: share text, public title and description.
- `app/u/[username]/opengraph-image.tsx`: per-maker 1200x630 OG image.
- `app/u/[username]/page.tsx` sets `twitter: {card, title, description}` with no image, and there is no `twitter-image` file, so X falls back to `og:image`.
- `app/layout.tsx`: `metadataBase` is set, but the OG `url` is the GitHub repo, the twitter image points at `/og-image.png` (only `public/og-image.jpg` exists) and the copy still says 2025 while `WRAP_YEAR = 2026`.
- Public link gating: `lib/profile-view.ts` `getPublicLinkPath` (consent, not opted out, year visible or revealed). The reveal fires on entering the final slide.

## 3. Maker decisions (binding)

1. "Global rank" on the card is the maker's position among all wrapped makers for that year, ranked by votes received (`LeaderboardPosition` from `lib/leaderboard-position.ts`, rendered with `formatLeaderboardPosition`, e.g. `#42 of 1,300 makers`). It is not the PH yearly rank.
2. Rank fallback: no leaderboard position for that year (opted out, truncated, no saved row) shows Best day. No best day either shows Launches. Never a "-" rank row.
3. Public page share: X, LinkedIn and Threads intents plus Copy. No PNG there; the OG image does the visual job.
4. Merge order: leaderboard first (it produces positions), then share. Until then `WrapSlides` passes `globalRank={null}`; after the merge the controller wires `account.leaderboardPositions[year]`.

## 4. Approach

Client PNG plus the existing server OG. The DOM card (html-to-image, already a dependency) is redesigned around persona plus rank. The PNG goes to Save and to the Web Share sheet. Link previews keep using the `/@username` OG image. Zero new routes, zero PH calls, works for opted-out makers and replays.

Rejected: a server-rendered share card per maker and year (only reads saved rows, so opted-out, unrevealed and unconsented makers get nothing) and intents-only with the stat-first card (misses the main ask).

## 5. Design

### Share card (the PNG)

Persona is the hero, rank second, small stats below, maker identity on top, brand at the bottom. Same white card, `rounded-[3rem]`, `w-[min(320px,100%)]`.

```
+------------------------------+
| (o) @alex            2026    |
|                              |
| THE BLITZSCALER              |   persona name, large italic, two lines max
| You ship fast and scale hard.|   persona description
|                              |
| GLOBAL RANK  #42 of 1,300 makers
| BEST DAY             #4      |
| UPVOTES              812     |
|                              |
| PH                    [P]    |
| WRAPPED                      |
| product-hunt-wrapped.vercel.app/@alex
+------------------------------+
```

Rows, in order:

- Leaderboard position present: Global rank, then Best day (when there is one), then Upvotes.
- No position, best day present: Best day, then Upvotes.
- Neither: Launches, then Upvotes (Upvotes is dropped when there are no launches, so a Rising Star with no launches shows only "Launches 0").

The card body lives in `components/ShareCard.tsx` and takes a pure view model built by `getShareCardModel` in `lib/share.ts`, so FinalCard stays small.

### Actions under the card

```
Phone (Web Share with files)        Desktop / no file share
[ Share image ] [ Save ]            [ Save ] [ Copy my result ]
[ X ] [ LinkedIn ] [ Threads ] [ Copy ]   [ X ] [ LinkedIn ] [ Threads ]
[ Start Over ]                      [ Start Over ]
Remove my stats                     Remove my stats
```

- Share image: shown only when `navigator.canShare({ files })` is true. Shares `{ files: [png], text }` with the link inside `text` (several apps drop `url` when files are attached). The PNG blob is pre-rendered when the final card mounts (after fonts and the avatar load) and again when the card content changes (the link appears once the reveal succeeds), so the tap calls `navigator.share` right away and keeps the user gesture on iOS Safari.
- Intents open in a new tab with `rel='noopener noreferrer'`:
  - X: `https://x.com/intent/post?text=&url=`
  - Threads: `https://www.threads.com/intent/post?text=&url=` (host confirmed against the Threads web intents docs, updated 2026-03-19; `threads.net` is the old host)
  - LinkedIn: `https://www.linkedin.com/sharing/share-offsite/?url=` (URL only, the OG image carries the persona)
- Copy my result: clipboard text built for a PH comment, e.g. `The Blitzscaler · Global rank #42 of 1,300 makers · 2026 · product-hunt-wrapped.vercel.app/@alex`.
- Errors are visible: one `role='status'` line under the actions using the `share-message` pattern. "Couldn't save the image. Take a screenshot instead.", "Couldn't share the image. Take a screenshot instead.", "Copied", "Couldn't copy". Cancel (`AbortError`) shows nothing.
- Clipboard missing or rejected (old in-app browsers): the text appears in a read-only, selectable field instead.
- Intent text never starts with `@username`: the PH username is not the maker's X or Threads handle, and an `@` would tag a stranger.

### Pure logic (tests first)

- `lib/site-url.ts`: `getSiteUrl` (from `NEXT_PUBLIC_SITE_URL`, same default as the layout), `toAbsoluteUrl`, `toDisplayUrl`.
- `lib/share-intents.ts`: `getIntentUrl(network, { text, url })`, network labels.
- `lib/share.ts`: `getShareCardModel` (rank fallback), `getResultText`, `getIntentText`, `getPublicShareText`, `getShareLinkPath`, `getShareImageFileName`.

### Link target

- `/@username` when `getPublicLinkPath(...)` is non-null for that session (consent, not opted out, year revealed). Before the reveal succeeds, when it fails, or for opted-out makers: the site root. The link updates when the revealed years change.
- `WrapSlides` gets the account and session revealed years through new optional props (`account`, `revealedYears`), because `WrappedApp` does not pass them today and this lane does not edit `WrappedApp`.
- Replaying a past year still links to `/@username`. The preview shows the newest visible year's persona, the share text names the replayed year.
- Public page: the single `ShareButton` becomes the intent row plus Copy link, and a "Leaderboard" link to `/leaderboard`.

### Metadata fixes

- `app/layout.tsx`: OG `url` to `/`, twitter image to `/og-image.jpg`, copy uses `WRAP_YEAR`, site URL from `lib/site-url.ts`.
- `app/u/[username]/twitter-image.tsx` re-exports the OG image with its `alt`, `size` and `contentType`, so X gets an explicit `twitter:image`.
- Public page `openGraph` gains `url: /@username` so shares canonicalise to the pretty URL.

### Data, server, privacy, cost

- No schema change, no new server action, no PH API call.
- Privacy holds by reuse: the public link only appears through `getPublicLinkPath`; the OG route still goes through `getPublicProfile`. The PNG and copy text are the maker's own action on their own data, so they work when opted out.
- No private data on the card: products supported and account age stay off it.

### Edge cases

- Avatar CORS breaks the render: retry once without the avatar, then show the error on Save or Share. The avatar keeps `alt=''` (decorative, the username sits beside it).
- Long persona names ("The Conversation Starter") fit 320 px in two lines.

## 6. Files

New: `components/ShareCard.tsx`, `components/ShareActions.tsx`, `components/ShareIntentLinks.tsx`, `components/PublicShareActions.tsx`, `components/useShareImage.ts`, `components/useShareMessage.ts`, `lib/site-url.ts`, `lib/share-intents.ts` (+ tests), `app/u/[username]/twitter-image.tsx`.

Changed: `components/FinalCard.tsx`, `components/WrapSlides.tsx`, `components/PublicProfile.tsx`, `lib/share.ts`, `lib/share.test.ts`, `app/layout.tsx`, `app/u/[username]/page.tsx`.

Removed: `components/ShareButton.tsx` (replaced by `PublicShareActions`).

## 7. Controller wiring after the leaderboard merges

- `components/WrappedApp.tsx`: pass `account={account}` and `revealedYears={revealedYears}` to `WrapSlides`.
- `components/WrapSlides.tsx`: replace `globalRank={null}` with `globalRank={account?.leaderboardPositions[year] ?? null}`.
