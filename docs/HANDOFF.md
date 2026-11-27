# iknowaplace — handoff

Last updated: 26 Nov 2026. Read this first when picking the project up again, then `CLAUDE.md` and `docs/PRODUCT.md` (the source of truth for every decision below).

## Where things stand
- **Planning is finished.** The product has been narrowed, and every vocabulary decision is locked in `docs/PRODUCT.md`.
- **No code yet.** No git repo, no commits and no website skeleton.
- **Insider picks sheet is mostly complete:** `data/insider-picks.xlsx`.
  - 116 rows: 113 pass the entry rule, plus 3 test places that fail it (Casse-Croûte, Brat, Flat Iron Covent Garden).
  - Every passing place has a zone, type, cuisine, occasions, price band, a website (or next-best link) and a button label.
  - 23 places have booking links.
  - Cells suggested by Claude rather than the owner are **light purple**, and the last column ("Has Claude suggestions?") says "yes" on those rows.

## Key decisions (details in PRODUCT.md)
| Topic | Decision |
|---|---|
| Product | A London guide to **candlelit, romantic or intimate** restaurants, wine bars, cocktail bars and pubs. Portfolio project; the site never explains how it was built. |
| Entry rule | Candlelit (low, warm light) is a must, **plus** romantic **or** intimate. Noise, size and formality don't matter. Applies to every place. |
| Out of scope | Cafés, brunch spots, pop-ups, supper clubs, non-dining activities, events. |
| Journey | Scroll-animated entry → **occasion** → **neighbourhood** (grouped by zone, with counts) → Airbnb-style results list with filters → detail page → outbound booking link. ♡ saves in localStorage. |
| Occasions (5) | date night · special occasion · friends' night out · family · just me. First date was dropped (date night covers it). Friends' night out means 2+ friends, so in practice it matches date night. Just me only where walk-ins or solo bookings are confirmed. |
| Filters | Price (ceiling) · cuisine · type. **Faceted:** filters only offer options that exist in the current results, with counts. A filter with a single option is hidden. Neighbourhood counts depend on the chosen occasion. |
| Place types | restaurant · wine-bar · cocktail-bar · pub |
| Cuisines | 15 groups plus "Bar" (used by wine and cocktail bars). Pubs use their food's cuisine. |
| Price bands | £ up to £20 · ££ £20–40 · £££ £40–100 · ££££ £100+ per person, matching Google's price ranges (a meal, or a couple of drinks and a snack at a bar). Symbols only on screen. |
| Dropped tags | Vibe picker, image grid, keyword dictionary, 👍/👎, Light, Aesthetic, **Mood** and **Seating**. |
| Button labels | "Book a table on their site" only when a booking link exists; otherwise "Visit website". Never "Book now". |
| Live data | Google photos, hours and rating loaded live by Place ID, in our own design, with attribution, a daily cap and a candle-glow fallback image. Only Place IDs are stored. |
| Pipeline | OpenStreetMap discovery → Google Place ID → polite website reading → AI **qualify** (entry rule plus evidence) → AI **tag** → review low-confidence places → `places.json` + run report. Model: Gemini API free tier only for now (£0); Claude Haiku 5.5 is the deferred backup. |
| Existing places | **Enrich only:** Place ID plus missing booking links, **added automatically**. The owner's tags are never changed. |
| Closures | Places Google marks permanently closed **disappear from the site automatically**; the run report lists them. |
| Scheduled runs (v1.1) | A monthly GitHub Actions run opens a pull request for the owner to approve. |
| Budget | About (amount) total; every paid service has a hard cap. |

## v1 plan
1. **Set up:** git, a public GitHub repo, and the React + TypeScript + Vite skeleton. ← **next**
2. **Finish the Insider picks sheet** (in parallel with the build; see the owner to-dos below).
3. **Build the website journey** using the Insider picks, with tests for listing and filter logic and the sheet converter.
4. **Build the pipeline**, run the answer-key test, and grow the list with AI-found places.
5. **Live Google photos and hours** (Google Cloud account, restricted browser key, daily cap, fallback image), plus price-band suggestions from Google's price ranges.
6. **Entry scroll animation** (respect `prefers-reduced-motion`).
7. **Deploy** to a public URL.
8. **README and accuracy write-up.**

v1.1 (stretch): scheduled monthly pipeline pull request, "Welcome back" home, motion polish.

## Housekeeping (do during step 1)
- [x] **Sheets renamed:** the real data is `data/insider-picks.xlsx`; the blank template is `data/insider-picks-template.xlsx`.
- [x] **Sheet generator moved into the repo:** `scripts/make-insider-template.py`. Run `python3 scripts/make-insider-template.py`; it writes the blank template to `data/insider-picks-template.xlsx` and never touches the real data file. Needs `openpyxl`.
- [x] **Backups moved into the repo:** `data/backups/` (see Gotchas). Decided: dated backups are git-ignored; `clean-dropdowns-reference.xlsx` is committed.
- [x] **`.gitignore`:** `.env`, `node_modules`, build output, `.DS_Store`, `.claude/settings.local.json`, Excel lock files (`~$*.xlsx`).
- [ ] **Button labels by link type:** derive the label in the site code from the link. Instagram → "See them on Instagram ↗"; guide listing (Michelin, SquareMeal) → "View listing ↗". *Proposed, not yet confirmed by the owner.*

## Owner to-dos on the sheet
- Review the purple suggestions (occasions, prices, cuisines, websites, booking links, labels).
- Add **2 more "no" test places** (target 5). Good examples: romantic but brightly lit, or candlelit but neither romantic nor intimate.
- Fill in **"Your note"** where you have something to say (empty for all rows); for Insider picks it becomes the "why it's on the list" line. **Own photo?** is also empty.
- Replace guide-listing links with Instagram if you know the handles: Hanar, The Crown Tavern, Jolene Newington Green, Santo Remedio Borough.
- Check the single-source websites: Gremio de Brixton, Auberge Waterloo, Ffiona's.
- Optional calls:
  - add **just me** to wine bars you know take walk-ins (Sager + Wilde, Ducksoup, Bar Levan, Passione Vino, Little Cellars, The Winemakers Club, Humble Grape, Vivat Bacchus)
  - **family** for Andrew Edmunds?
  - **special occasion** for Mazi as well as Zephyr?
  - re-add **Julie's** (removed on request, but it's open)
  - add **Kudu at 7 Moxon Street, Marylebone** (its Peckham site closed and it moved)

## Gotchas
- **Close the sheet in Excel (Don't Save) before Claude edits it.** If Excel saves an old copy, it overwrites the edits. Excel also re-saves dropdowns in a format openpyxl drops; restore them from `data/backups/clean-dropdowns-reference.xlsx` (same column layout as the current sheet).
- **Backups in `data/backups/`:**
  - `2026-11-26-before-closure-removals.xlsx`: the sheet as the owner filled it, before any closed or out-of-scope places were removed.
  - `2026-11-26-before-mood-drop.xlsx`: the sheet just before the Mood and Seating columns were removed (it includes cuisines and occasions).
  - `clean-dropdowns-reference.xlsx`: an empty copy of the current layout, used to restore dropdowns.
- The Coverage sheet's formulas are written by the generator. Don't delete columns in place; rebuild from the template and copy the data across instead.

## Next step
**v1 step 1 is in progress.** Decided 26 Nov 2026:
- **Packages approved:** React, TypeScript, Vite, Tailwind CSS, React Router, Vitest (plus oxlint, which comes with the Vite template).
- **GitHub: option B.** GitHub CLI (`gh`), owner logs in once.

Done: `git init` (branch `main`), `.gitignore` (dated backups ignored; `clean-dropdowns-reference.xlsx` kept), the Vite skeleton with placeholder screens and routes, the locked vocabulary in `src/data/vocabulary.ts` with a test. Lint, build and tests pass.

Also done: `gh` installed and logged in; git author set to the GitHub noreply email (keeps the personal email out of public history); sheets renamed; first commits pushed to the public repo.

**v1 step 3 in progress.** Done: the sheet converter (`npm run convert-picks` → `src/data/places.json` with 113 places + `pipeline/answer-key.json` with 116 rows), with tests. Zone 2 is stored as `alsoInZone` and counts under both zones.

Also done: the listing logic in `src/listing/` (occasion → area → faceted filters → sort, empty-state loosening, Where screen counts), with tests that also check every count against the real places.

Also done: the full journey with plain styling. Occasion → Where (with "All of <zone>") → Results (filter bar, cards, ♡, empty state with loosening) → Detail (why it's on the list, good for, outbound links) → Saved (remove with undo). The search lives in the web address; saved places, last search and last visit date are in localStorage. Cards and detail use a CSS candle-glow image until photos arrive.

**Next:** v1 step 4, the pipeline (or the design pass first, if preferred). Live Google photos and hours come in step 5.
