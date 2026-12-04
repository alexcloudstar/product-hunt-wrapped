# Sign in with Product Hunt Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the developer-token login with a one-click "Sign in with Product Hunt" OAuth flow, keeping the access token in an encrypted httpOnly cookie only.

**Architecture:**

- Two route handlers do the OAuth flow: `/api/auth/login` and `/api/auth/callback`. A third, `/api/auth/logout`, signs the user out.
- `lib/session.ts` encrypts cookies with `jose`.
- `getUserData()` reads the token from the cookie on the server and returns a `{ ok, ... }` result.
- `app/page.tsx` becomes a server component that tells the client whether a session exists. The old client page moves to `components/WrappedApp.tsx`, and the token input is replaced by `components/SignIn.tsx`.

**Tech Stack:** Next.js 16.1.1 App Router, React 19.2.3, Tailwind 4, `jose`, Drizzle + Neon. Package manager is npm.

**Spec:** `docs/superpowers/specs/2026-12-02-product-hunt-oauth-login-design.md`. Read it before starting any task.

## Global Constraints

**Tooling and dependencies**

- Package manager: npm (`package-lock.json`). Run `npm ci` once before Task 1; `node_modules` is not installed.
- New dependencies, pinned exactly with no `^`: `jose@6.2.19`, `clsx@2.1.1`, `tailwind-merge@3.7.3`.

**Code style (maker's rules)**

- No code comments.
- No `any`.
- No `console.log`.
- No inline `style`.
- No template-literal or concatenated `className`. Use `cn()` from `lib/utils.ts`.
- Named constants instead of magic strings and numbers.
- Semantic HTML.
- Import order: external packages, internal (`@/`) modules, relative imports, with a blank line between groups.
- Never swallow errors. Log with `console.error` or re-throw. No empty `catch`.
- No em dashes (U+2014) in any copy or code.

**Git and secrets**

- Do not commit, push, or create branches. Leave every change in the working tree; the maker commits when they choose.
- Never create, edit, or overwrite `.env.local` or any `.env` file other than `.env.example`. For local checks, pass dummy env vars inline on the command line.

**OAuth values (from the spec)**

- Env vars: `PH_CLIENT_ID`, `PH_CLIENT_SECRET`, `APP_URL`, `SESSION_SECRET` (32 random bytes, base64). `DATABASE_URL` already exists.
- PH endpoints:
  - authorize: `https://api.producthunt.com/v2/oauth/authorize`
  - token: `https://api.producthunt.com/v2/oauth/token`
- Scope: `public private`.
- `redirect_uri` = `${APP_URL origin}/api/auth/callback`.

**Cookies**

- `ph_session`: encrypted `{ accessToken }`, 3600 s, path `/`.
- `ph_oauth`: encrypted `{ state, codeVerifier }`, 600 s, path `/api/auth`.
- Both: httpOnly, `secure` only when `NODE_ENV === 'production'`, `sameSite: 'lax'`.

**Error codes and copy**

- Auth error codes in the URL: exactly `denied`, `expired`, `failed`.
- Toast copy, verbatim:
  - denied: `Sign in was cancelled. Nothing was shared.`
  - expired: `Sign in timed out. Try again.`
  - failed: `Couldn't sign in with Product Hunt. Try again.`
  - rate limited: `Product Hunt is busy right now. Try again in a few minutes.`

**Local checks**

- Build and dev may need a `DATABASE_URL`. Use the dummy `postgresql://user:pass@localhost:5432/db` inline if none is set.
- Dummy env for local checks:

  ```
  PH_CLIENT_ID=dummy PH_CLIENT_SECRET=dummy APP_URL=http://localhost:3000 SESSION_SECRET=$(openssl rand -base64 32)
  ```

## Review Focus

1. **`APP_URL` with a trailing slash** (`http://localhost:3000/`) must not cause a redirect loop in `/api/auth/login`. Compare origins via `new URL(...).origin`. Test in Task 2.
2. **Callback reached without the `ph_oauth` cookie** (back button after success, or a different browser context) must redirect to `/?auth_error=expired` and set no `ph_session`. Test in Task 2.
3. **Callback with matching state but no `code`** must redirect to `failed` without calling the token endpoint. Test in Task 2.
4. **A garbage or expired `ph_session` cookie on `/`** must render the sign-in screen (HTTP 200), not a 500. Test in Task 4.
5. **An unknown `auth_error` value** (`/?auth_error=<script>`) must be ignored: no toast, and the value is never reflected into the page. Test in Task 4.

---

### Task 1: Dependencies, env access, `cn()`, cookie encryption

**Files:**
- Modify: `package.json`, `package-lock.json` (via npm)
- Create: `lib/env.ts`, `lib/utils.ts`, `lib/session.ts`, `.env.example`

**Interfaces:**
- Produces:
  - `lib/env.ts`: `getEnv(): { phClientId: string; phClientSecret: string; appOrigin: string; sessionKey: Uint8Array }`.
    - Throws `Error('Missing env var: <NAME>')` for each of the four vars.
    - `appOrigin` = `new URL(process.env.APP_URL).origin`.
    - `sessionKey` = base64-decoded `SESSION_SECRET`. Throw `Error('SESSION_SECRET must decode to 32 bytes')` otherwise.
  - `lib/utils.ts`: `cn(...inputs: ClassValue[]): string` (`twMerge(clsx(inputs))`).
  - `lib/session.ts` constants: `SESSION_COOKIE = 'ph_session'`, `OAUTH_COOKIE = 'ph_oauth'`, `SESSION_MAX_AGE_SECONDS = 3600`, `OAUTH_MAX_AGE_SECONDS = 600`.
  - `lib/session.ts` functions:
    - `encryptPayload(payload: Record<string, string>, maxAgeSeconds: number): Promise<string>`: `EncryptJWT`, `alg: 'dir'`, `enc: 'A256GCM'`, `setIssuedAt()`, `setExpirationTime(`${maxAgeSeconds}s`)`.
    - `decryptPayload(value: string | undefined): Promise<Record<string, unknown> | null>`: returns `null` for `undefined` and for any `errors.JOSEError`, and re-throws anything else.
    - `createSession(accessToken: string): Promise<void>`
    - `getSessionToken(): Promise<string | null>`
    - `deleteSession(): Promise<void>`
    - `type OAuthState = { state: string; codeVerifier: string }`
    - `setOAuthState(value: OAuthState): Promise<void>`
    - `consumeOAuthState(): Promise<OAuthState | null>`: reads, deletes, and validates both fields are non-empty strings.
    - All of these use `await cookies()` from `next/headers`, with the flags from Global Constraints.

- [ ] **Step 1: Install**

  Run: `npm ci && npm install --save-exact jose@6.2.19 clsx@2.1.1 tailwind-merge@3.7.3`

  Expected: `package.json` lists the three with exact versions, no `^`.

- [ ] **Step 2: Create `lib/env.ts`, `lib/utils.ts`, `lib/session.ts`** with the interfaces above.

- [ ] **Step 3: Create `.env.example`** with empty values for `DATABASE_URL`, `PH_CLIENT_ID`, `PH_CLIENT_SECRET`, `APP_URL`, `SESSION_SECRET`.

- [ ] **Step 4: Verify the encryption round trip, tampering, and expiry**

  Run:

  ```bash
  SESSION_SECRET=$(openssl rand -base64 32) PH_CLIENT_ID=x PH_CLIENT_SECRET=x APP_URL=http://localhost:3000/ npx tsx -e "
  import { encryptPayload, decryptPayload } from './lib/session';
  import { getEnv } from './lib/env';
  (async () => {
    const t = await encryptPayload({ accessToken: 'abc' }, 60);
    console.log('roundtrip', (await decryptPayload(t))?.accessToken === 'abc');
    console.log('tampered', (await decryptPayload(t.slice(0, -4) + 'AAAA')) === null);
    console.log('garbage', (await decryptPayload('garbage')) === null);
    const e = await encryptPayload({ accessToken: 'abc' }, -1);
    console.log('expired', (await decryptPayload(e)) === null);
    console.log('origin', getEnv().appOrigin === 'http://localhost:3000');
  })();"
  ```

  Expected: five lines, each ending in `true`.

  If `next/headers` can't be imported outside Next, move the two pure functions into `lib/crypto.ts` and import them from there; `session.ts` re-exports nothing.

- [ ] **Step 5: Typecheck**

  Run: `npx tsc --noEmit`

  Expected: no errors.

### Task 2: OAuth helpers and the three auth routes

**Files:**
- Create: `lib/oauth.ts`, `app/api/auth/login/route.ts`, `app/api/auth/callback/route.ts`, `app/api/auth/logout/route.ts`

**Interfaces:**
- Consumes: `getEnv`, `setOAuthState`, `consumeOAuthState`, `createSession`, `deleteSession` (Task 1).
- Produces (`lib/oauth.ts`):
  - Constants: `PH_AUTHORIZE_URL`, `PH_TOKEN_URL`, `PH_SCOPE = 'public private'`, `CALLBACK_PATH = '/api/auth/callback'`, `LOGIN_PATH = '/api/auth/login'`.
  - `AUTH_ERROR_CODES = ['denied', 'expired', 'failed'] as const`
  - `type AuthErrorCode = (typeof AUTH_ERROR_CODES)[number]`
  - `isAuthErrorCode(value: unknown): value is AuthErrorCode`
  - `getRedirectUri(): string`
  - `createState(): string`: 32 random bytes, base64url.
  - `createPkcePair(): Promise<{ codeVerifier: string; codeChallenge: string }>`: the verifier is 32 random bytes as base64url (43 chars). The challenge is base64url(SHA-256(verifier)) with no padding. Use Web Crypto.
  - `buildAuthorizeUrl(input: { state: string; codeChallenge: string }): string`: query params `client_id`, `redirect_uri`, `response_type=code`, `scope`, `state`, `code_challenge`, `code_challenge_method=S256`.
  - `exchangeCodeForToken(input: { code: string; codeVerifier: string }): Promise<string | null>`
    - POST `application/x-www-form-urlencoded` with `client_id`, `client_secret`, `redirect_uri`, `grant_type=authorization_code`, `code`, `code_verifier`, and `Accept: application/json`.
    - If the response status is 400 or 415, retry once with the same fields as a JSON body.
    - Return `access_token` when it is a non-empty string, else `null`.
    - Network errors propagate.
  - `authErrorRedirect(code: AuthErrorCode): NextResponse`: redirect to `${appOrigin}/?auth_error=${code}`.

- [ ] **Step 1: Write `lib/oauth.ts`** per the interfaces.

- [ ] **Step 2: Write `app/api/auth/login/route.ts`** with `GET(request: NextRequest)`.
  - If `request.nextUrl.origin !== getEnv().appOrigin`, return `NextResponse.redirect(new URL(LOGIN_PATH, appOrigin))`.
  - Otherwise: `createState()` and `createPkcePair()`, then `setOAuthState`, then redirect to `buildAuthorizeUrl(...)`.

- [ ] **Step 3: Write `app/api/auth/callback/route.ts`** with `GET(request: NextRequest)`, in this order:
  1. If the `error` param is present: call `consumeOAuthState()` (which deletes the cookie), then return `authErrorRedirect('denied')`.
  2. Run `consumeOAuthState()`. If it returns null, or the stored state doesn't equal the `state` param: `expired`.
  3. If the `code` param is missing: `failed`.
  4. Call `exchangeCodeForToken` inside try/catch. Log the error with `console.error`; on null or an error: `failed`.
  5. Call `createSession(token)` and redirect to `${appOrigin}/`.

  Never put PH's error text in the URL.

- [ ] **Step 4: Write `app/api/auth/logout/route.ts`** with `POST()`: `deleteSession()`, then `NextResponse.redirect(new URL('/', appOrigin), 303)`.

- [ ] **Step 5: Start the dev server with dummy env**

  Run:

  ```bash
  DATABASE_URL=postgresql://user:pass@localhost:5432/db PH_CLIENT_ID=dummy PH_CLIENT_SECRET=dummy APP_URL=http://localhost:3000/ SESSION_SECRET=$(openssl rand -base64 32) npm run dev
  ```

  Run it in the background; it is used by Steps 6-10.

- [ ] **Step 6: Verify login redirects to PH and sets the state cookie** (Review Focus 1: trailing slash in `APP_URL`)

  Run: `curl -sI http://localhost:3000/api/auth/login`

  Expected:
  - Status 307 or 302.
  - `location:` starts with `https://api.producthunt.com/v2/oauth/authorize?` and contains `scope=public+private` (or `public%20private`), `code_challenge_method=S256`, and `redirect_uri=http%3A%2F%2Flocalhost%3A3000%2Fapi%2Fauth%2Fcallback`.
  - `set-cookie: ph_oauth=` with `HttpOnly`, `SameSite=lax` and `Path=/api/auth`.

- [ ] **Step 7: Verify the canonical-host bounce**

  Run: `curl -sI http://127.0.0.1:3000/api/auth/login`

  Expected: the redirect `location: http://localhost:3000/api/auth/login`, and no `ph_oauth` cookie set.

- [ ] **Step 8: Verify the denied and missing-cookie paths** (Review Focus 2)

  Run:

  ```bash
  curl -sI 'http://localhost:3000/api/auth/callback?error=access_denied' | grep -i location
  curl -sI 'http://localhost:3000/api/auth/callback?code=x&state=y' | grep -iE 'location|set-cookie'
  ```

  Expected:
  - The first returns `location: http://localhost:3000/?auth_error=denied`.
  - The second returns `location: http://localhost:3000/?auth_error=expired`, with no `ph_session=` set-cookie.

- [ ] **Step 9: Verify state present but code missing** (Review Focus 3)

  Run (with `JAR` set to a file path in the session scratchpad directory):

  ```bash
  rm -f "$JAR"; LOC=$(curl -s -c "$JAR" -o /dev/null -w '%{redirect_url}' http://localhost:3000/api/auth/login); STATE=$(echo "$LOC" | sed -n 's/.*[?&]state=\([^&]*\).*/\1/p'); curl -sI -b "$JAR" "http://localhost:3000/api/auth/callback?state=$STATE" | grep -i location
  ```

  Expected: `location: http://localhost:3000/?auth_error=failed`.

- [ ] **Step 10: Verify logout**

  Run: `curl -sI -X POST http://localhost:3000/api/auth/logout | grep -iE 'HTTP|location|set-cookie'`

  Expected: `303`, `location: http://localhost:3000/`, and a `ph_session=` set-cookie that clears it (empty value or `Max-Age=0`/past `Expires`).

- [ ] **Step 11: Typecheck and lint**

  Run: `npx tsc --noEmit && npm run lint`

  Expected: no errors.

### Task 3: `getUserData` reads the session and returns a result

**Files:**
- Modify: `app/actions/getUserData.ts`, `app/actions/getMakers.ts`

**Interfaces:**
- Consumes: `getSessionToken`, `deleteSession` (Task 1).
- Produces:
  - `type GetUserDataError = 'unauthenticated' | 'rate_limited' | 'ph_error'`
  - `type GetUserDataResult = { ok: true; data: TUserData } | { ok: false; error: GetUserDataError }`
  - `getUserData(): Promise<GetUserDataResult>`: no parameters. `TUserData` is unchanged and still exported.

- [ ] **Step 1: Change `getUserData`.** Keep the GraphQL query string exactly as it is (query changes belong to `features.md` item 3).
  - No session token: return `unauthenticated` without calling PH.
  - PH 401: `deleteSession()`, then `unauthenticated`.
  - PH 429: `rate_limited`.
  - Any other non-OK response: `ph_error`.
  - Parse JSON into `unknown`. If `errors` is present, or `data.viewer.user.username` isn't a string: `ph_error`.
  - Network errors: catch, `console.error`, return `ph_error`.

- [ ] **Step 2: Record the maker without blocking the wrap.**
  - Replace the check-then-insert with `db.insert(makers_table).values({ username }).onConflictDoNothing().returning({ id: makers_table.id })` inside try/catch.
  - Call `revalidatePath('/')` only when a row was returned.
  - On error, `console.error` and continue, still returning `{ ok: true, data }`.

- [ ] **Step 3: Remove `getMakerByUsername`** from `app/actions/getMakers.ts` if nothing else imports it (`grep -rn getMakerByUsername app components`).

- [ ] **Step 4: Typecheck**

  Run: `npx tsc --noEmit`

  Expected: errors only in `app/page.tsx`, which still calls `getUserData(token)`. Task 4 fixes them. No errors in `app/actions/*`.

### Task 4: Sign-in screen, page split, client flow, README

**Files:**
- Create: `components/WrappedApp.tsx`, `components/SignIn.tsx`
- Modify: `app/page.tsx` (rewrite as a server component), `components/FinalCard.tsx`, `README.md`
- Delete: `components/UserInput.tsx`

**Interfaces:**
- Consumes: `getSessionToken` (Task 1); `isAuthErrorCode`, `AuthErrorCode`, `LOGIN_PATH` (Task 2); `getUserData`, `GetUserDataResult` (Task 3).
- Produces:
  - `WrappedApp(props: { hasSession: boolean; authError: AuthErrorCode | null })`
  - `SignIn(props: { recentMakers: string[] })`

- [ ] **Step 1: Rewrite `app/page.tsx` as an async server component.**

  ```
  default async function Page({ searchParams }: { searchParams: Promise<{ auth_error?: string | string[] }> })
  ```

  - `hasSession` = `(await getSessionToken()) !== null`.
  - `authError` = the param if `isAuthErrorCode` accepts it, else `null`.
  - Render `<WrappedApp hasSession={hasSession} authError={authError} />`.

- [ ] **Step 2: Create `components/WrappedApp.tsx`.** Move the current `app/page.tsx` client code in as-is, then make these changes:
  - Remove the `token` state and `handleDbSubmit`.
  - On mount, if `hasSession`: show the existing loader overlay and call `getUserData()`.
    - `ok`: set data and go to step `-1`.
    - `unauthenticated`: show the expired toast.
    - `rate_limited`: show the rate-limited toast.
    - `ph_error`: show the failed toast.
  - On mount, if `authError` is set: show its toast copy, then `router.replace('/')`.
  - Toast copy comes from a constant map using the verbatim strings in Global Constraints.
  - Render `<SignIn recentMakers={recentMakers} />` where `<UserInput>` was.
  - Give the toast `role='alert'`.
  - `FinalCard`'s `onReset` now goes to step `-1` (replay without signing in again).

- [ ] **Step 3: Create `components/SignIn.tsx`** following the spec's "UI: sign-in screen" sketch.
  - Keep the marquees, the badge link, the headline, and the roadmap link, copied from `UserInput.tsx`.
  - The primary control is `<a href={LOGIN_PATH}>`, labelled `Sign in with Product Hunt`.
  - On click, set `isRedirecting`. While it is true, show a spinner and `Opening Product Hunt...`, and `preventDefault` any further clicks.
  - Trust list, verbatim:
    - `Read-only: we read your launches, votes and ranks`
    - `Your login is never stored and expires in 1 hour`
    - `Open source: see the code on GitHub`, linking to `https://github.com/alexcloudstar/product-hunt-wrapped`
  - Do not include `Join the leaderboard of 2025 makers`.
  - Use `cn()` for every conditional class.

- [ ] **Step 4: Delete `components/UserInput.tsx`.**

  Run: `grep -rn "UserInput" app components`

  Expected: no matches.

- [ ] **Step 5: Add sign-out to `components/FinalCard.tsx`**: `<form action='/api/auth/logout' method='post'><button type='submit'>Sign out</button></form>`, styled like the existing secondary action.

- [ ] **Step 6: Update `README.md`.**
  - Replace lines 17-18 ("Zero Storage", "Client-Side Only") with: sign in with Product Hunt (read-only); the access token is kept only in an encrypted cookie for 1 hour and never in a database; only the public username is saved.
  - Document all five env vars from `.env.example`.
  - Remove the claim that `DATABASE_URL` is optional.

- [ ] **Step 7: Typecheck, lint, build**

  Run:

  ```bash
  npx tsc --noEmit && npm run lint && DATABASE_URL=postgresql://user:pass@localhost:5432/db PH_CLIENT_ID=dummy PH_CLIENT_SECRET=dummy APP_URL=http://localhost:3000 SESSION_SECRET=$(openssl rand -base64 32) npm run build
  ```

  Expected: zero TypeScript errors, and the build succeeds.

- [ ] **Step 8: Verify a garbage session cookie** (Review Focus 4)

  With the dev server from Task 2 Step 5 running, run:

  ```bash
  curl -s -o /dev/null -w '%{http_code}\n' -H 'Cookie: ph_session=garbage' http://localhost:3000/ && curl -s -H 'Cookie: ph_session=garbage' http://localhost:3000/ | grep -c 'Sign in with Product Hunt'
  ```

  Expected: `200`, then a count of 1 or more.

- [ ] **Step 9: Verify an unknown `auth_error` is not reflected** (Review Focus 5)

  Run: `curl -s 'http://localhost:3000/?auth_error=%3Cscript%3Ealert(1)%3C%2Fscript%3E' | grep -c '<script>alert(1)'`

  Expected: `0`.

- [ ] **Step 10: Stop the dev server.**

## Maker checklist after the plan (needs a real PH OAuth app)

Run spec verification steps 1, 2, 5, 6, 7 and 8 with real `.env.local` values. These cover:

- the real consent screen
- the deny button
- the cookie being invisible to `document.cookie`
- the token never appearing in network responses
- iOS and Android with the PH app installed (pass rule in the spec)
- sign-out

Also confirm that PH accepts PKCE alongside `client_secret`, and which token body encoding worked.
