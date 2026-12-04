# Sign in with Product Hunt: design

Date: 2026-12-02
Status: draft, awaiting maker approval
Relates to: `features.md` item 1 (P0) and `LAUNCH_FEEDBACK.md` items 1.1 and 1.2

## Intent

Replace the "paste your developer token" login with a one-click "Sign in with Product Hunt" OAuth flow.

At the 2025 launch this was the most-raised complaint:

- "Complicated and doubty as f" was the most-upvoted critical comment.
- Commenters didn't know what the token could access.
- One user couldn't get a token on their phone.
- Another user missed the instructions.

The maker has decided to drop the developer token entirely.

Product Hunt does not expose other users' data, so the stats have to come from a login. The leaderboard planned in `features.md` item 7 also needs our server to fetch the stats itself, so nobody can fake their numbers from the browser.

## Goals

- **One click to start.** The user clicks one button, approves on Product Hunt's own page, and lands back in the app with their wrap loading.
- **Works on mobile** (iOS Safari, Android Chrome) as well as desktop.
- **The access token never reaches browser JavaScript and is never written to the database or logs.** It lives only in an encrypted, httpOnly session cookie that expires after 1 hour.
- **The server fetches the PH data itself**, so later features (leaderboard snapshots, `features.md` item 7) can trust the numbers.
- **The login screen says plainly** what is read, and that the login is not kept.
- **The README privacy section matches reality.**

## Non-goals

- **Rate-limit handling beyond a clear error.** The maker has decided the shared 6,250-points-per-15-minutes app quota is fine for now. A 429 from PH shows "Product Hunt is busy, try again in a few minutes". There's no retry queue and no caching.
- **Query trimming, pagination, year filtering** (`features.md` item 3).
- **Leaderboard snapshots and "Save my wrap"** (item 7). The login copy must not mention the leaderboard until item 7 ships.
- **OAuth on Vercel preview deployments.** Preview URLs are dynamic and can't match a registered redirect URI. Only production and localhost need to work.
- **Write scope or any action on the user's behalf.**
- **Accounts, user tables, or a "remember me" longer than the 1-hour session.**

## Anti-goals (would make this a failure even if it works)

- The access token stored in the DB, logged, or returned to the client in any form.
- Any setup step on Product Hunt's side for the user (creating apps, copying URLs).
- Stats computed or submitted by the browser and trusted by the server.
- A login screen that still shows the token input, tutorial video, or redirect-URL instructions.

## Constraints

**From the PH API docs** (`https://api.producthunt.com/v2/docs`, checked 2026-12-02):

- Authorize:

  ```
  GET https://api.producthunt.com/v2/oauth/authorize?client_id&redirect_uri&response_type=code&scope=public+private
  ```

  `private` is needed to read the logged-in user's data. `state` is supported. PKCE with `S256` is optional for confidential clients.
- Token:

  ```
  POST https://api.producthunt.com/v2/oauth/token
  ```

  Takes `client_id`, `client_secret`, `redirect_uri`, `grant_type=authorization_code`, `code`, and `code_verifier` when PKCE is used.
  - The response is `{ access_token, token_type: "bearer" }`.
  - **No `expires_in` and no refresh token are documented**, so we can't know when a token expires.
  - The docs show JSON bodies on one page and `application/x-www-form-urlencoded` in the PKCE section. The builder should use form-encoded (standard OAuth) and fall back to JSON if PH rejects it.
- `redirect_uri` must exactly match a URI registered on the PH app.
- The API must not be used commercially without PH's permission.

**From the code and setup:**

- Stack: Next.js 16.1.1 App Router, React 19.2, Tailwind 4, Vercel. Package manager: npm (`package-lock.json`).
- `app/page.tsx` is a 410-line client component holding all state. Today it keeps the token in `useState` and calls the server action `getUserData(token)` in `app/actions/getUserData.ts`.
- `getUserData` currently dereferences `data.data.viewer.user.username` without checking for GraphQL errors. It also does a check-then-insert into `makers` that can throw.
- Maker code-style rules:
  - no comments
  - no `any`
  - no `console.log`
  - no inline styles
  - no template-literal classNames (use `cn()`)
  - named constants instead of magic values
  - semantic HTML
  - pinned dependency versions
  - consistent success/error response shape
- `package.json` has no typecheck script and no test runner yet.

## Approaches considered

1. **Hand-built server flow (chosen).**
   - Two route handlers do the OAuth dance, and the token goes into an encrypted httpOnly cookie. The server action reads the cookie and calls PH.
   - Small surface: about 4 new files and one crypto dependency.
   - Server-fetched stats keep the leaderboard trustworthy.
2. **Auth library** (Auth.js v5 or Better Auth with a custom PH provider).
   - Session and state handling come ready-made.
   - Rejected: PH isn't a built-in provider, the user profile comes from GraphQL rather than a userinfo endpoint, and these libraries bring account/DB machinery this app doesn't need. Too much for one provider.
3. **Fully client-side public client with PKCE.**
   - The token would never reach our server.
   - Rejected: the browser would have to submit its own stats for the leaderboard, so anyone could fake their numbers. It also depends on PH allowing browser CORS calls, which is unverified.

The maker picked option 1 on 2026-12-02.

## Design

### Environment variables

| Name | Purpose |
| --- | --- |
| `PH_CLIENT_ID` | PH app API key |
| `PH_CLIENT_SECRET` | PH app secret. Server only. |
| `APP_URL` | Origin used to build `redirect_uri` = `${APP_URL}/api/auth/callback`. For example `http://localhost:3000` locally, and the production domain on Vercel. |
| `SESSION_SECRET` | 32 random bytes, base64. Used to encrypt cookies. |

- Read them through one small server-only module (`lib/env.ts`) that throws a clear error when a variable is missing.
- Add all of them to a new `.env.example` with empty values. Never commit values.

### Files

| File | Role |
| --- | --- |
| `lib/env.ts` | Typed access to the four env vars. Server only. |
| `lib/session.ts` | Encrypt and decrypt cookie payloads with `jose` (`EncryptJWT` / `jwtDecrypt`, `dir` + `A256GCM`). Exports `createSession`, `getSessionToken`, `deleteSession`, plus helpers for the short-lived OAuth state cookie. |
| `lib/oauth.ts` | Builds the authorize URL. Generates `state` and the PKCE verifier/challenge with Web Crypto. Exchanges the code for a token. Holds the PH endpoint URLs and the scope string as named constants. |
| `app/api/auth/login/route.ts` | `GET`: first, if the request origin isn't the `APP_URL` origin (another Vercel alias, `www` vs apex, `127.0.0.1` vs `localhost`), redirect to `${APP_URL}/api/auth/login` and stop. Otherwise create `state` + `code_verifier`, store them in a 10-minute encrypted httpOnly cookie `ph_oauth`, and redirect (302) to PH authorize. This keeps the cookie on the same host that PH sends the user back to. |
| `app/api/auth/callback/route.ts` | `GET`: handles the return from PH (see Callback below). |
| `app/api/auth/logout/route.ts` | `POST`: deletes `ph_session` and redirects to `/`. POST, so a link on another site can't sign people out. |
| `app/actions/getUserData.ts` | No longer takes a token. Reads it from the session cookie and returns a result object (see Data fetch below). |
| `app/page.tsx` | Becomes a small server component. Checks whether a valid session exists, reads `searchParams.auth_error`, and renders `<WrappedApp hasSession authError />`. |
| `components/WrappedApp.tsx` | The current client code from `app/page.tsx`, moved as-is, with the token state removed and the sign-in wiring added. |
| `components/SignIn.tsx` | Replaces `UserInput.tsx` (see UI below). |
| `components/UserInput.tsx` | Deleted. |
| `lib/utils.ts` | `cn()` helper (`clsx` + `tailwind-merge`) for the new components. |

New dependencies, pinned exactly:

- `jose@6.2.19`
- `clsx@2.1.1`
- `tailwind-merge@3.7.3`

### Cookies

| Cookie | Contents | Lifetime | Flags |
| --- | --- | --- | --- |
| `ph_oauth` | encrypted `{ state, codeVerifier }` | 10 min, deleted in the callback | httpOnly, `secure` in production, `sameSite=lax`, path `/api/auth` |
| `ph_session` | encrypted `{ accessToken }`, with JWT `exp` 1 hour | 1 hour | httpOnly, `secure` in production, `sameSite=lax`, path `/` |

`sameSite=lax` is required so the cookies survive the top-level redirect back from PH.

### Callback (`/api/auth/callback`)

1. If PH sent `error` (for example, the user clicked deny): delete `ph_oauth` and redirect to `/?auth_error=denied`.
2. Read and decrypt `ph_oauth`. If it is missing, fails to decrypt, or its `state` doesn't match the query `state`: redirect to `/?auth_error=expired`.
3. Exchange `code` (with `code_verifier`) at the token endpoint. On a non-200 response or no `access_token`: redirect to `/?auth_error=failed`.
4. Set `ph_session`, delete `ph_oauth`, and redirect to `/`.

The callback never echoes PH error text into the URL. Only the three fixed codes are used.

**Mobile risk.** If the PH mobile app intercepts the authorize link, the callback may open in a different browser context that doesn't have the `ph_oauth` cookie, and the user sees "timed out".

- Ship the cookie-bound design first. It ties the login to the browser that started it, which protects against login CSRF.
- If device test 7 fails, switch to carrying `{ state, codeVerifier, issuedAt }` inside the `state` param itself, encrypted with `jose`, with a 10-minute expiry check. That trades some CSRF binding for working in a different browser context.
- Pass rule for test 7: sign-in completes on iOS Safari and Android Chrome with the PH app installed.

### Data fetch (`getUserData`)

The function returns one shape:

```
{ ok: true, data: TUserData }
| { ok: false, error: 'unauthenticated' | 'rate_limited' | 'ph_error' }
```

- No session cookie, or a cookie that fails to decrypt or has expired: `unauthenticated`. PH is not called.
- PH returns 401: delete `ph_session`, return `unauthenticated`.
- PH returns 429: `rate_limited`.
- PH returns any other non-200 response, a body with `errors`, or `data.viewer.user` missing: `ph_error`.
- The `makers` insert switches to `onConflictDoNothing()` inside a try/catch. A DB failure must not fail the wrap.
- The query itself is unchanged by this design (item 3 owns that).

### Client flow (`WrappedApp`)

- `hasSession === false`: show `SignIn`. If `authError` is set, show the existing error toast with:
  - `denied`: "Sign in was cancelled. Nothing was shared."
  - `expired`: "Sign in timed out. Try again."
  - `failed`: "Couldn't sign in with Product Hunt. Try again."
- `hasSession === true`: on mount, show the existing "Fetching your 2025..." loader (the year copy is item 4's job) and call `getUserData()`.
  - `ok`: go to the `Landing` step as today.
  - `unauthenticated`: show `SignIn` with the `expired` message.
  - `rate_limited`: show `SignIn` with "Product Hunt is busy right now. Try again in a few minutes."
  - `ph_error`: show `SignIn` with the `failed` message.
- After an error, clear the `auth_error` query param from the URL (`router.replace('/')`) so a refresh doesn't show it again.
- "Start over" replays the story without signing in again.
- A small "Sign out" control on the final card posts to `/api/auth/logout`.

### UI: sign-in screen (`SignIn.tsx`)

**Visual direction:** keep the current look: black background, PH orange `#FF6154`, the big italic "Find Your Rank." headline, the top and bottom "Recently Wrapped" marquees, the PH badge, and the roadmap link. The token input becomes a single primary button, and three short lines of trust copy go under it.

```
        RECENTLY WRAPPED
  ~~~~ @maker1  @maker2  @maker3 ~~~~

        [ #1 Product of the Day badge ]

            FIND YOUR
              RANK.

  ┌──────────────────────────────────┐
  │  (P)  Sign in with Product Hunt  │   <- primary, PH orange
  └──────────────────────────────────┘

   ✓ Read-only: we read your launches, votes and ranks
   ✓ Your login is never stored and expires in 1 hour
   ✓ Open source: see the code on GitHub   <- link

        [ Influence the Roadmap → ]

  ~~~~ @maker4  @maker5  @maker6 ~~~~
```

**Component tree:**

- `app/page.tsx` (server)
  - `WrappedApp` (client)
    - `SignIn`
      - `UserMarquee` (top)
      - badge
      - headline
      - sign-in link
      - trust list
      - roadmap link
      - `UserMarquee` (bottom)
    - error toast (existing)
    - loader overlay (existing)

**Interactions:**

- The sign-in control is an `<a href="/api/auth/login">` styled as a button. A full-page navigation is required for the OAuth redirect.
- On click, the button shows a spinner and the label "Opening Product Hunt...". This guards against double taps.
- The error toast has `role="alert"`.

**Removed:**

- the token input
- the "Watch Tutorial" button
- the help modal (video, steps, redirect-URL copy button)
- the `@` prefix
- the "Join the leaderboard of 2025 makers" line, which would be untrue until item 7 ships

### README

Replace the "Zero Storage" and "Client-Side Only" bullets (lines 17-18) with an accurate description:

- Sign in with Product Hunt, read-only.
- The access token is kept only in an encrypted cookie for 1 hour, never in a database.
- Only the public username is saved.

Add the four env vars to the setup section, and fix the claim that `DATABASE_URL` is optional.

## Verification

There's no test runner yet; that's `features.md` P1. Check the following by hand. `npx tsc --noEmit` and `npm run build` must pass with zero errors.

1. Local happy path: localhost → sign in → PH consent → back → wrap loads.
2. Click "Deny" on PH: back to sign-in with the "cancelled" toast.
3. Open `/api/auth/callback?code=x&state=wrong`: "timed out" toast, and no session cookie is set.
4. Tamper with the `ph_session` cookie value: treated as signed out.
5. Check DevTools → Application → Cookies. `ph_session` is httpOnly. `document.cookie` in the console doesn't show it.
6. Search the network tab and the server action responses for the token value: it never appears.
7. Production: iOS Safari and Android Chrome, both with the PH app installed and without it.
8. Sign out clears the cookie, and reloading shows the sign-in screen.

## Calls made by Claude (maker to check)

- **Canonical host bounce** in the login route, so users who arrive on a non-canonical domain don't break sign-in.
- **Cookie-bound state first**, with the stateless fallback only if real-device testing fails.
- **Session length of 1 hour**, then sign in again.
- **`app/page.tsx` becomes a server component**, and the current client code moves to `components/WrappedApp.tsx`. This lets the page know whether a session exists before rendering, so the sign-in screen doesn't flash.
- **Sign-out sits on the final card only.** "Start over" keeps the session.
- **`jose`** for cookie encryption, rather than `iron-session`. It has zero dependencies.

## Left to the builder

- Exact Tailwind classes, spacing, and the PH logo asset for the button. PH offers brand assets and asks for attribution.
- Whether `lib/oauth.ts` and `lib/session.ts` merge into one file, as long as each stays focused.
- Token request body encoding (form first, JSON fallback; see Constraints).

## Maker actions (outside the code)

- Register a PH OAuth app at `https://www.producthunt.com/v2/oauth/applications`. Add the redirect URIs `http://localhost:3000/api/auth/callback` and `https://<production domain>/api/auth/callback`.
  - If PH allows only one redirect URI per app, create two apps (dev and prod), each with its own `PH_CLIENT_ID` / `PH_CLIENT_SECRET`.
- Set the four env vars in Vercel (Production) and in a local `.env.local`.
- Confirm which production domain is live: the code mentions both `product-hunt-wrapped.vercel.app` and `product-hunt-wrap.vercel.app`.
