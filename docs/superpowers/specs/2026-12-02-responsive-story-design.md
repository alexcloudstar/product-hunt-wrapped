# Responsive story: short design

Date: 2026-12-02. Branch `feat/mobile` (off `2026`). Covers `features.md` item 2 (P0, mobile) plus the maker's report that everything is too big on a laptop.

## Why

- The maker's laptop window is about 630 px tall. The final card needs about 680 px, so it slides under the progress bar and pushes Save, Start Over, Sign out and Remove my stats off screen.
- On phones, `h-screen` gets cut off by iOS toolbars, and 5-digit numbers overflow (at `text-9xl`, "12,345" is 424 px wide in a 342 px slot).
- Sign out and Remove my stats are 16 px tall. Navigation is tap-only.

## Goals

- Every story screen fits without clipping or sideways overflow at 320x568, 375x667, 390x844, 1280x600, 1280x720 and 1440x900, including a 6-character number.
- Same look. Big screens keep today's sizes; only short or narrow screens shrink.
- Swipe left for the next slide, right for the previous one. Taps keep working.
- 44 px tap targets for the small final-card controls.

## Non-goals

Arrow-key navigation (P2 item 9), a fixed-size PNG export, restyling, the roadmap page beyond its heading and height.

## Approaches

1. **Fluid sizing with `clamp()` / `min()` over `vw` and `dvh` (chosen).** Sizes follow both width and height, so odd window heights work. Defined once as Tailwind theme tokens.
2. Breakpoints only (`sm/md/lg` plus height queries): step changes, misses in-between heights. Rejected.
3. Scale whole slides with a CSS transform: needs JS measuring, blurs text, fights framer-motion. Rejected.

## Design

- Theme tokens in `app/globals.css` (`@theme`): stat number, rank number, display heading, final card number, hero heading, each `clamp(min, min(Xvw, Ydvh), today's size)` with line-height 1.
- `h-screen` / `min-h-screen` become `h-dvh` / `min-h-dvh`. Bottom controls get `env(safe-area-inset-bottom)` padding.
- The story area reserves room under the progress bar. Below about 560 px tall it scrolls instead of clipping.
- Final card: width, padding, gaps, number and button padding scale with `dvh`. The PNG export still uses `pixelRatio: 3`.
- Swipe: framer-motion `onPanEnd` on the story area (no new dependency), with a pure `getSwipeDirection(dx, dy)` helper. A swipe never also counts as a tap. `touch-action: pan-y` keeps vertical scrolling.

## Calls made by Claude

- PNG export size follows the on-screen card (still 3x), not fixed.
- Swipe threshold 50 px, horizontal only when |dx| is at least 1.5 times |dy|.
- Arrow keys left for P2 item 9.
