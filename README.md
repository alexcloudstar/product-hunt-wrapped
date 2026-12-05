<a href="https://www.producthunt.com/products/product-hunt-wrapped-2025?embed=true&amp;utm_source=badge-top-post-badge&amp;utm_medium=badge&amp;utm_campaign=badge-product-hunt-wrapped-2025" target="_blank" rel="noopener noreferrer"><img alt="Product Hunt Wrapped 2025 - Your 2025 maker journey, visualized. | Product Hunt" width="250" height="54" src="https://api.producthunt.com/widgets/embed-image/v1/top-post-badge.svg?post_id=1054380&amp;theme=light&amp;period=daily&amp;t=1766921678422"></a>

# 🚀 Product Hunt Wrapped 2026

![Product Hunt Wrapped](https://img.shields.io/badge/Product%20Hunt-Wrapped%202026-orange?style=for-the-badge&logo=producthunt)
![Privacy](https://img.shields.io/badge/Privacy-Safe-blue?style=for-the-badge)

**Product Hunt Wrapped** is a high-fidelity _Year in Review_ for makers. Visualize your launch velocity, vote counts, and global rankings in a beautiful, shareable **Story** format.

**Wrapped is yearly.** Wrap your 2026, replay 2025 and earlier years, and see where you rank on the 2026 leaderboard. The badge above is from the 2025 launch.

---


## 🔐 Privacy & Security

> **Your data, your control.**

- 🔑 **Sign in with Product Hunt:** One click, read-only. You approve access on Product Hunt's own page.
- 🛡️ **No stored token:** Your access token is kept only in an encrypted, httpOnly cookie for 1 hour. It is never written to a database or logs, and browser JavaScript can't read it.
- 🗄️ **What is saved:** Your public username, name, headline and profile picture link, plus a stats snapshot for each year you wrap: launches, upvotes received, comments, #1 finishes, best ranks and the thumbnail of your best launch. This powers the leaderboard, the "Top makers" marquee and your public page. Your login, private upvotes and hunts are never saved.
- 🌐 **What is public:** A year only appears on your public page (`/@username`) and the leaderboard after you reveal it. Teased years stay private.
- 🧹 **Remove it anytime:** Tap "Remove my stats" on the final card. It deletes your saved stats and takes you off the leaderboard and your public page, and stops future wraps from saving them.
- 🔎 **Open Source:** Audit the code yourself privacy is built-in, not a promise.

**Note:** Product Hunt doesn't expose other users' data, so your stats are fetched on the server with the token from your session, then discarded when the cookie expires or you sign out.


## ✨ Features

- 🎬 **The Story Reel:** An animated journey through your launches for the year, daily ranks and global standing. Wrap the current year, or replay any earlier one.
- 🧑‍🚀 **Maker Personas:** A custom personality type (e.g., "The Blitzscaler"), with how it changed since last year and how rare it is.
- 🔍 **Deeper slides:** Launch rhythm, your niche, and a launch goal for next year that gets recapped in your next wrap.
- 🗓️ **Year picker:** A card per year on your profile, so Wrapped works as a yearly ritual.
- 🏆 **Leaderboard:** `/leaderboard/[year]` ranks wrapped makers by votes, best rank or launches, with a persona filter. The home page shows the top makers of the current year.
- 🙋 **Public profiles:** Each maker gets a page at `/@username` with a link preview image.
- 🤝 **Compare with a friend:** Put two makers side by side at `/compare/[a]/[b]`.
- 📸 **Instant Export:** Share high-DPI PNGs of your stats to X/Twitter and LinkedIn.
- 🗺️ **Roadmap:** Suggest and vote on what gets built next at `/roadmap`.


## 🛠 Tech Stack

- 🖥️ **Frontend:** Next.js 16, Tailwind CSS, Framer Motion
- 🗄️ **Database:** [Neon](https://neon.tech) (PostgreSQL) for maker profiles, yearly launch stats snapshots, and roadmap suggestions and votes
- 🖼️ **Image Generation:** `html-to-image`
- 🎉 **Animations:** Canvas Confetti


## 🚦 Getting Started

1. **Clone the repo**
	```bash
	git clone https://github.com/alexcloudstar/product-hunt-wrapped.git
	cd product-hunt-wrapped
	bun install
	```
2. **Set up your environment**
	- Register an OAuth app at [producthunt.com/v2/oauth/applications](https://www.producthunt.com/v2/oauth/applications) and add `https://localhost:3000/api/auth/callback` as the redirect URI. Product Hunt only accepts HTTPS redirect URIs, and each app takes one, so use a separate app for production.
	- Copy `.env.example` to `.env.local` and fill in all five variables:

	| Variable | Purpose |
	| --- | --- |
	| `DATABASE_URL` | Neon DB connection string. Required: the app stores maker profiles and yearly launch stats. |
	| `PH_CLIENT_ID` | API key of your Product Hunt OAuth app. |
	| `PH_CLIENT_SECRET` | API secret of your Product Hunt OAuth app. Server only. |
	| `APP_URL` | Origin of the app, used to build the redirect URI (`APP_URL/api/auth/callback`). For example `https://localhost:3000`. |
	| `SESSION_SECRET` | 32 random bytes, base64. Encrypts the session cookies. Generate one with `openssl rand -base64 32`. |
3. **Run the app**
	```bash
	bun run dev:https
	```
	This runs `next dev --experimental-https`. The first run creates a local certificate and may ask for your password.
4. **Open in your browser**
	- Visit [https://localhost:3000](https://localhost:3000)


## 🧪 Scripts

| Command | What it does |
| --- | --- |
| `bun run lint` | ESLint. |
| `bun run typecheck` | `tsc --noEmit`. |
| `bun run test` | Unit tests in `lib/*.test.ts`. |
| `bun run db:migrate` | Applies pending Drizzle migrations from `db/migrations`. Needs `DATABASE_URL`. |

CI (`.github/workflows/ci.yml`) runs lint, typecheck and tests on every pull request and on pushes to `main`. It does not run `bun run build`, which needs `DATABASE_URL` while Next collects page data.

---

_Built with 🧡 by [Alex Cloudstar](https://www.producthunt.com/@alexcloudstar) for the Maker Community._
