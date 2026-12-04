# Responsive story Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every story screen fits phones and short laptop windows, big numbers never overflow, and the story supports swipe.

**Architecture:** Fluid size tokens (`clamp` over `vw` and `dvh`) in the Tailwind theme replace fixed text sizes; `dvh` replaces `vh`; the final card scales with height; a pure swipe helper drives framer-motion pan handling.

**Tech Stack:** Next.js 16.5, React 19.3, Tailwind 4 (`@theme` in `app/globals.css`), framer-motion 14, node:test via tsx, Bun.

**Spec:** `docs/superpowers/specs/2026-12-02-responsive-story-design.md`

## Global Constraints

- Branch `feat/mobile`. No commits, pushes, stashes or branches. Bun only: `bun run test`, `bunx tsc --noEmit`, `bun run lint`, `bun run build`. No new dependencies.
- Tests first for any `lib/` code (maker hook); Write/Edit tools only, never shell edits.
- Code style: no comments, no `any`, no `console.log`, `cn()` for conditional classNames, no inline `style` props, named constants, no em dashes, files under 400 lines.
- Same visual design. At 1440x900 every size equals today's (the `clamp` max is today's value).
- Target sizes: 320x568, 375x667, 390x844, 1280x600, 1280x720, 1440x900. Nothing clipped, no sideways overflow, including a 6-character number like "12,345".
- Swipe: `SWIPE_MIN_DISTANCE = 50` px; horizontal only when `Math.abs(dx) >= SWIPE_AXIS_RATIO * Math.abs(dy)` with `SWIPE_AXIS_RATIO = 1.5`; `dx < 0` is next, `dx > 0` is previous.

## Review Focus

1. A swipe also firing the tap handler (double advance, or advance then back). Task 1.
2. The persona-trigger slide: a next-swipe must start the analysis exactly like a right-half tap. Task 1.
3. Vertical scrolling on a short phone blocked by the swipe handling. Task 1 (`touch-action: pan-y`).
4. The final card at 1280x600: Save, Start Over, Sign out and Remove my stats all visible without scrolling. Task 3.
5. 1440x900 looks unchanged (no token shrinks a big screen). Task 2.

---

### Task 1: Swipe navigation

**Files:** Create `lib/swipe.ts`, test `lib/swipe.test.ts`; modify `components/WrappedApp.tsx`.

**Interfaces:** Produces `export const SWIPE_MIN_DISTANCE = 50`, `export const SWIPE_AXIS_RATIO = 1.5`, `export type SwipeDirection = 'next' | 'prev'`, `export function getSwipeDirection(dx: number, dy: number): SwipeDirection | null`.

- [ ] **Step 1: Tests:** `(-60, 0)` is `'next'`; `(60, 0)` is `'prev'`; `(-50, 0)` is `'next'` (boundary inclusive); `(-49, 0)` is `null`; `(-60, 50)` is `null` (60 < 1.5 * 50); `(-75, 50)` is `'next'`; `(0, 0)` is `null`.
- [ ] **Step 2:** Run `bun run test`, expect the new file to fail. Implement. Run again, expect pass.
- [ ] **Step 3: Wire it.** Make the story tap area a `motion.div` with `onPanEnd` reading `info.offset.x/y` into `getSwipeDirection`. `'next'` runs the same action as a right-half tap (including `startAnalysis()` on the persona-trigger slide); `'prev'` the same as a left-half tap. When a pan ended as a swipe, the click that follows is ignored (a ref flag reset on the next pointer down). Add `touch-action: pan-y` via the Tailwind class `touch-pan-y`. Buttons and links inside slides keep working (existing `closest('button'|'a')` guard).
- [ ] **Step 4:** `bun run test`, `bunx tsc --noEmit`, `bun run lint` clean.

### Task 2: Fluid size tokens and dvh

**Files:** Modify `app/globals.css`, `components/BigStat.tsx`, `components/WrapSlides.tsx` (rank number), `components/SupportedProducts.tsx` (heading), `components/Landing.tsx` (h1 and height), `components/LoadingScreen.tsx`, `components/SignIn.tsx`, `components/WrappedApp.tsx`, `app/roadmap/Roadmap.tsx` (heading and height).

**Interfaces:** Theme tokens in `@theme` (each with `--text-<name>--line-height: 1`), used as `text-<name>` utilities:
- `--text-stat: clamp(3.5rem, min(22vw, 16dvh), 8rem)` (BigStat, was `text-9xl`)
- `--text-rank: clamp(3rem, min(20vw, 14dvh), 6rem)` (rank slide number, was `text-8xl`)
- `--text-display: clamp(2.5rem, min(15vw, 11dvh), 4.5rem)` (Landing "WRAPPED.", SupportedProducts heading, were `text-7xl`)
- `--text-card-stat: clamp(2.75rem, min(16vw, 10dvh), 6rem)` (final card number, was `text-8xl`; used in Task 3)
- `--text-hero: clamp(3.5rem, 14vw, 10rem)` (roadmap h1, was `text-8xl md:text-[10rem]`)

- [ ] **Step 1:** Add the tokens; replace the classes listed above. Keep every other class.
- [ ] **Step 2:** `h-screen` to `h-dvh` and `min-h-screen` to `min-h-dvh` in `WrappedApp`, `Landing`, `LoadingScreen`, `SignIn`, `Roadmap`.
- [ ] **Step 3:** BigStat spacing: icon and label margins scale with height (`mb-[clamp(1rem,4dvh,2rem)]` for the icon block, `mb-[clamp(0.5rem,2dvh,1rem)]` for label and number).
- [ ] **Step 4:** `bunx tsc --noEmit`, `bun run lint`, `bun run build` clean. Report each class replaced (file:line).

### Task 3: Final card fits, tap targets, safe area

**Files:** Modify `components/FinalCard.tsx`, `components/WrappedApp.tsx` (story area padding/scroll).

- [ ] **Step 1: Story area:** reserve the progress bar (`pt-12`), bottom padding `pb-[max(1.5rem,env(safe-area-inset-bottom))]`, and `overflow-y-auto` so screens under about 560 px scroll instead of clipping.
- [ ] **Step 2: Final card scales with height:** width `w-[min(320px,100%)]`; padding `p-[clamp(1.25rem,4dvh,2.5rem)]`; the `mb-10` gaps `mb-[clamp(1rem,3.5dvh,2.5rem)]`; number `text-card-stat`; Save / Start Over `py-[clamp(0.75rem,2.2dvh,1.25rem)]`; the `mt-8` above them `mt-[clamp(1rem,3dvh,2rem)]`.
- [ ] **Step 3: Tap targets:** Sign out and Remove my stats keep their look but get `min-h-11 inline-flex items-center px-2` (44 px hit area). Keep them side by side.
- [ ] **Step 4:** `bunx tsc --noEmit`, `bun run lint`, `bun run build` clean.

### Controller step: measure

Render the app in a same-origin iframe at each target size with the maker's session, step through every slide, and record content top/bottom against the viewport and any sideways overflow; probe "12,345" at `text-stat` and `text-card-stat` widths at 320 and 375. Check 1440x900 sizes equal the old ones.
