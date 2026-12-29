# iknowaplace — Claude Code project instructions

## Project
- **Portfolio project.** The goal is a polished, fully working website that shows the owner can design a product and build and automate it with AI and Claude Code. Polish and complete features matter more than user numbers.
- **The website is a standalone consumer product.** Do not add "How it works" pages, pipeline stats or AI internals to the site. The build story lives in the repo (README, docs, pipeline reports) and on the owner's portfolio site.
- The owner is a beginner using Claude Code. Explain the reasoning behind recommendations and keep code understandable.
- Keep costs minimal. Every paid service needs a hard cap. Exception agreed by the owner: Google photos may cost up to (amount)/month for 3 months after launch, then (amount)/month (see `docs/PRODUCT.md`).

## Product
- Name: iknowaplace (lowercase styling).
- A London guide to **candlelit, romantic and intimate** restaurants, wine bars, cocktail bars and pubs. Entry rule: low, warm light from a real flame (candles or oil candles, not only electric lamps) **and** romantic or intimate. Cafés, brunch spots and non-dining activities are out of scope.
- Voice: a thoughtful, friendly London insider; conversational, not corporate.
- Read `docs/PRODUCT.md` before designing or implementing anything. It is the source of truth for the journey, the locked vocabulary (occasions, types, price bands, areas, cuisines), data fields, listing rules, the pipeline and the plan.

## Scope
- **v1 (core):** follow the Plan in `docs/PRODUCT.md`:
  - entry scroll animation → occasion → neighbourhood → Airbnb-style results list with filters → place detail → outbound booking link
  - ♡ saved places in localStorage
  - live Google photos in our own design (no opening hours: owner, 19 Dec 2026)
  - an offline AI pipeline that finds, qualifies and tags places to fill gaps (260 places on the site, 23 Dec 2026)
  - tests, deployment and a README
- **v1.1 (stretch):** monthly scheduled pipeline run (GitHub Actions) that opens a pull request for approval, "Welcome back" home and motion polish. Don't start these before v1 works.
- **Not planned:** see Future ideas in `docs/PRODUCT.md`. Don't build them.
- **Never:**
  - accounts, payments, in-app booking or events
  - scraping aggregators (Google Maps, Time Out, TripAdvisor, etc.)
  - storing Google content other than Place IDs

## Architecture
- React + TypeScript + Vite; Tailwind CSS if useful.
- **The website is static, with no backend in v1.** Place data comes from `places.json`; user state is in localStorage.
- Google photos are fetched live in the browser with a Google browser key restricted to the site's domain and the APIs used. Set a daily limit, and show a candle-glow fallback image when it's reached. Load one photo per card, lazily.
- **The offline pipeline** is a separate script. It discovers places via OpenStreetMap, looks up Google Place IDs, reads venue websites politely (respecting robots.txt, rate-limited), uses AI to check the entry rule and tag places into the locked vocabulary with confidence scores and evidence, and writes `places.json` plus a run report to `pipeline/reports/`.
- Street addresses (street number and name only) live in `src/data/addresses.json`, from OpenStreetMap or the venue's own site, never from Google.
- Keep place data, listing logic, pipeline and UI components separate. Use explicit types.
- On-site filtering and sorting are deterministic. AI use is disclosed on each AI-found place ("Suggested by AI" on its card and panel), with no footer line; the "Insider's pick" label marks only the owner's hand-chosen favourites.

## Working rules
- Before implementing a feature, briefly explain the plan, affected files and acceptance criteria. Implement one small feature at a time.
- Ask before adding a dependency (including animation libraries), API, paid service or database.
- Build the working flow first, then add scroll and motion effects. Respect `prefers-reduced-motion`.
- Prioritise mobile usability, accessible controls, keyboard navigation and clear feedback.
- Write automated tests for listing logic (filters and sorting), the Insider picks sheet converter and pipeline helpers.
- Never show unverified facts: no exact prices, menus, dishes, dietary claims or availability. No opening hours or ratings: the booking link has them.
- Booking links are outbound only: one "Book a table ↗" button opens the booking page, or the place on Google Maps when there's no booking link. A "Website ↗" button beside it opens the venue's own site. A small "See the menu ↗" link in the panel's details opens the menu page on the venue's site (`src/data/menu-links.json`), only where there is one: never a PDF, never the menu's content. Never use "Book now".
- Images: our own photos, free-licence images with credit, or live Google photos with attribution.
- Never hardcode secrets or commit API keys. Pipeline keys live in a git-ignored `.env` (and GitHub secrets for scheduled runs).
- Commit in small, meaningful steps; the history is part of the portfolio.
- **The site is live** (https://iknowaplacelondon.com, Vercel). Once lint, build and tests pass, commit and push to `main`: that is the deploy. The Journey canvas is retired; don't update it (owner, 23 Dec 2026).
- After each feature, run lint, build and tests; report what passed and what needs manual testing.
- Update `docs/PRODUCT.md` when scope changes, and keep this file short and current.

## Definition of done (v1)
On a public URL, a user can:
- choose an occasion and a neighbourhood (or anywhere)
- browse real candlelit places as cards with photos, and filter by price, cuisine and type
- open a place with live photos, see why it's on the list, and follow its booking link
- ♡ save places
- refresh without losing saved places, on desktop and mobile

The repo contains:
- the pipeline
- a run report
- the answer-key accuracy write-up
- tests
- a README explaining the build
