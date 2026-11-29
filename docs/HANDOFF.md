# iknowaplace — handoff

Last updated: 29 Nov 2026. Read this first when picking the project up again, then `CLAUDE.md` and `docs/PRODUCT.md` (the source of truth for every decision).

**Deadline: v1 finished by about Sunday 13 December 2026.** Work in small steps; pick sensible defaults and say so; only stop for cost, look-and-feel or public-facing choices.

## Next up (in this order)

### 1. "Founder favourites" — start here
The owner wants to mark their top places with a special label and mix them through the results.
- **First task: find a name for the label.** Ideas raised so far: "Founder's favourite", "Founder's pick", "My favourite". The owner wants to explore new names before deciding. It must read clearly next to the existing labels **"Insider pick"** (every place the owner chose by hand) and **"AI-recommended"**, and suit the voice (a thoughtful, friendly London insider).
- **Then build it** (proposed, not yet confirmed):
  - a new **"Founder favourite?"** yes/no dropdown column in `data/insider-picks.xlsx`, read by the converter (`scripts/convert-picks/convert.ts`) into a new `Place` field
  - a distinct card and detail label
  - **mixing pattern** in the results, deterministic and tested (`src/listing/listing.ts`). The owner's example: "2 favourites → 2 normal places → 1 favourite, etc." Options offered, **not yet chosen**: **A** ★ ★ · · ★ · · ★ · · (two first, then one in every three) or **B** ★ ★ · · ★ ★ · · (alternating pairs). Filters apply first; the pattern runs within the matches.
  - suggested number of favourites: 10–20, so the label stays special (not yet confirmed)
  - update `docs/PRODUCT.md` (labels, listing rules) once decided

### 2. Design: the owner's own look and feel
The layout and journey stay; the **look** changes: typography, colours, textures, spacing, illustration and motion. The owner wants a **hand-drawn feel**, including the opening animation.
- Proposed process: the owner sends 3–6 references (sites, images, menus, magazines) and says what they like in each → Claude builds 2–3 style directions as clickable pages (same home and detail page in each) → the owner picks or mixes → it's applied across every screen.
- Hand-drawn opening: SVG line drawings that "draw themselves" as you scroll (no library needed). **Open question:** does the owner draw? Their own pen sketches, photographed and turned into animated lines, would be the most personal option; otherwise Claude draws in a hand-drawn style.
- The current entry ("lighting the candle", `src/screens/Entry.tsx` + `src/entry/scroll.ts`) and the quote card (`src/components/QuoteCard.tsx`) are the starting point and may be restyled.

### 3. After that (see the full list in the last chat)
- **Deploy.** Hosting not yet chosen: **Vercel** (recommended) or Netlify. The single-page app needs a rewrite rule so refreshing `/place/…` works. Suggested: deploy early to a private link so the owner can test on their phone during the design work.
- **Launch-day Google settings** (also in project memory): add the live domain to the `iknowaplace-browser` key; raise the budget from (amount) to **(amount)**; daily limits ≈ **140 photos** and **300 place requests**; write the date to drop back to (amount) (launch + 3 months) into `docs/PRODUCT.md`.
- Owner tests on phone and desktop.
- Link preview (Open Graph image and title), accessibility and speed check (Lighthouse), gentle page transitions.
- **README** (screenshots, architecture, the pipeline, the cost cap, how Claude Code was used, key decisions, accuracy results) and tidy the docs.
- Optional, cut first if short of time: price-band suggestions from Google's price ranges; the owner rewriting the 28 AI-written "why it's on the list" lines (they now appear on the quote cards); a custom domain.

## Where things stand (v1 steps 1–6 done)
- **Site:** the full journey works: entry → occasion → where → results (faceted filters) → detail → outbound links, plus ♡ Saved (localStorage). React 19 + TypeScript + Vite + Tailwind v4 + react-router.
- **Places: 130** = 102 Insider picks (`src/data/places.json`, from the sheet via `npm run convert-picks`) + 28 AI-recommended (`src/data/ai-places.json`, via `npm run pipeline:merge`).
- **Live Google data:** each place's Place ID is in `src/data/google-place-ids.json` (`npm run pipeline:place-ids`). Cards show 1 photo; the detail page shows 4 photos per place in total (the card's photo reused + 3 more on scroll), today's hours with open now, the week, the rating, photographer credits and Google Maps attribution. The "why it's on the list" line is a **"blind date with a book" quote card** after the photos. With no photo, a **book cover** (the name on brown paper) appears instead.
- **Entry:** scroll-driven "lighting the candle" scene; a still version for reduced motion.
- **Pipeline** (`pipeline/`): OpenStreetMap discovery → polite website reading (robots.txt, rate limits) → Gemini (free tier, `gemini-3.5-flash-lite`) qualifies and tags, using the venues' own photos → review spreadsheet → merge. Answer-key accuracy report: `docs/accuracy-report.md`. Run report: `pipeline/reports/2026-11-28-candidates.md`. Owner reviewed 68 + 5 spot checks: kept 28.
- **Cost cap** (Google Cloud project `iknowaplace-places`, London region):
  - (amount) budget with alerts at 20/60/100% and a Pub/Sub topic `billing-cap`
  - a Cloud Run function (`infra/billing-cap/`, deployed with `setup.sh`) that **switches billing off at the cap**, tested end to end on 29 Nov
  - daily limits: a set number of photos, 200 place requests, 300 text searches; every unused Places feature at 0
  - each browser may use at most 40 photos a day; each photo is paid for once per visit (`skipHttpRedirect`)
- **Tests:** 140 (listing, converter, pipeline helpers, Google helpers, scroll helpers, billing cap). Lint, build and tests pass. Everything is committed and pushed to `main`.

## Key decisions made in the last session (all in PRODUCT.md)
- Choice A for the pipeline: **no automatic inclusion**; every AI pass is reviewed. "Special occasion" was tightened, and "just me" needs website evidence (a code check).
- **Google photos only**: the owner has no own photos. Generic drawings were rejected because they can't show a specific place; an AI picture made from Google photos is forbidden by Google's terms.
- Photos per place: **1 on the card, 4 in total per place**, plus the quote card.
- **Budget after launch:** (amount) a month for 3 months, then (amount) (an owner exception, noted in CLAUDE.md).
- Removed: Gremio de Brixton (closed), The Black Duke (no Google listing of its own; quality over quantity), Dalloway Terrace, The Ivy Chelsea Garden and The Churchill Arms (not candlelit).

## Gotchas
- **Excel:** check for a `~$…xlsx` lock file before editing a spreadsheet; if it exists, the file is open, so stop. Back up first, to `data/backups/2026-MM-DD-….xlsx` (git-ignored by name pattern). If Excel's save seems not to land, the edits may live only in auto-recovery: ask the owner to "Save As" before closing.
- **gcloud** needs `CLOUDSDK_PYTHON=/opt/homebrew/bin/python3.14` (macOS's Python 3.9 is too old) and `PATH=/opt/homebrew/bin:$PATH`. Big quota cuts need `--allow-high-percentage-quota-decrease`.
- **Gemini free tier:** 500 requests a day for flash-lite; the qualify script stops cleanly at the daily limit.
- **Keys** live only in `.env` (`GEMINI_API_KEY`, `GOOGLE_PLACES_KEY`, `VITE_GOOGLE_BROWSER_KEY`). Never print or commit them. The browser key only works from `http://localhost:5173` (and `127.0.0.1:5173`) until the live domain is added.
- **Screenshots:** headless Chrome; for screenshots at scroll positions, a small DevTools-protocol script was used from the scratchpad (not in the repo). Phone width needs about 420px (Chrome's window minimum).
- **Fixing a wrong Google match:** add a better search to `pipeline/place-id-searches.json` (`""` means "no Google ID") and re-run `npm run pipeline:place-ids`.
- The spreadsheet's Coverage formulas come from `scripts/make-insider-template.py`; don't delete columns in place. Restore dropdowns from `data/backups/clean-dropdowns-reference.xlsx` if Excel drops them.
